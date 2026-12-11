# Kill gate: results

**Where the build is (2026-12-09):** Stage 4, Phase 3 (calibration) of the approved
`docs/DESIGN.md`, framed in `docs/FRAME-phase3.md` and approved by the author on 2026-12-08. The
author has played five centuries on the phone (Hungary, León and Castile, Norway, Rum, Jerusalem);
the last two, read against the bot, ended above 99 of every 100 strategic runs at the same level
(`docs/FRAME-phase3.md` section 9). England and the
Fatimids joined the six houses of 1100 (`f6153b7`). **Round 21 (below) is the first measurement
since round 17**, on `4bd696c`. The house cuts were refitted on that commit (`sim/hard.js`, 200
seeds a house, 18,400 runs), and the whole gate is complete: 344 arms, 68,800 runs. gate:check
and the founded thrones (`sim/difficulty.js`, about 10 hours) are still running. The model was moved into the engine (`src/engine/`) in Phase 1 and
the prototype retired; this file is the record. Rounds 1 to 4 were the numbers model.

`npm run gate` on f342cca with the round 17 cuts reproduces round 17: 46,800 runs, about 6.5 h
on four cores. The gate has since grown to 344 arms, 68,800 runs, about 24 hours.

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

**Carried:**
- England at 35.5 ±2.4 over 400 seeds, at the ceiling; the two seed sets disagree by 10 points.
- Byzantium: good play over-reaches (21 provinces on authority 100 by 1120) and loses to merchant
  play by 14.5 ±4.4; the kin answer is how it shows, not the cause (above).
- Sicily: building (+21 taken away), war (+6) and patronage (−12.5) all cost it; and the holy-war
  answer leaves 11 points behind. One trace first.
- Slots, the choice of building and the crown read are inert inside good play.
- Good play's lead over wide play inside the noise on Jerusalem and Hungary.
- Byzantium wins on rung 6 to 8 and almost never reaches the top three.
- The founded thrones' spread (the author: leave it), re-measured when `sim/difficulty.js` ends.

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

## R16 Round 16: good play takes the trade road (2026-12-04)

Full gate on 577637e with the cuts refitted on the same commit (`sim/hard.js`, 200 seeds a house,
**10,400 runs**, 6,051 s): 200 seeds per arm, **216 arms, 43,200 runs**. The gate resumed three
times across container restarts; the last 35,854 runs took 18,005 s on four cores, so the whole is
about 6 h. ±1 SE, ~ inside 2 SE. One rule changed since round 15: good play reads its ledger each
winter and, when trade would bring 15% or more of its income, plays that winter as a trader and
starts no war (577637e). Rivals of the strategic temperament, half of them, take the same road. It
does not carry the quiet succession's boon (6cbe255, 31774ce), which came after; round 17
measures that.

| | Round 16 | Round 15 |
|---|---|---|
| Strategic wins, top three | **28.2 ±1.3%, 16.7 ±1.1%** | 24.9, 17.5 |
| Byzantium, strategic wins | **38.0 ±3.4%** | 11.5 |
| The trade road taken away | **−5.6 ±1.1** (Byzantium −24, Sicily −11) | (new) |
| Strategic ahead of careful, wide, blob past the noise (houses) | **3, 2**, 6 of 6 | 5, 3, 6 |
| Survival, careful and strategic | **45.3 ±1.4%, 52.8 ±1.4%** | 40.0, 47.7 |
| Merchant wins, pooled | 11.7 ±0.9% | 14.3 |
| Crusades, jihads a century | 3.68, 2.98 | 3.58, 2.74 |
| Runs with 2 to 5 crusades, jihads | 88.3 ±0.9%, 75.7 ±1.2% | 89.8, 72.3 |
| Strategic minus blob, with and without authority | **+25.0 ±1.4**, +4.0 ±1.3 | +20.1, +3.5 |
| Careful minus blob, with and without authority | +12.2 ±1.1, +2.5 ±1.3 ~ | +9.2, +1.1 ~ |
| Building, research, slots taken away | **−10.2 ±1.5**, −6.3 ±1.2, −2.5 ±0.9 | −4.3, −3.5, −0.3 ~ |
| Trade, war, marriage taken away | **−5.3 ±1.0**, −7.2 ±1.4, −7.2 ±1.5 | 0.0 ~, −5.3, −5.3 |
| Pacts, fighting on taken away | −1.5 ±1.5 ~, −1.6 ±0.9 ~ | −5.4, −2.3 |
| The crown read taken away | −1.0 ±0.6 ~ | −0.1 ~ |
| Objectives' cost to strategic play | −1.7 ±0.9 ~ | −2.8 ±1.0 |

Strategic wins by house: Byzantium 38.0, Sicily 34.5, Castile 34.0, Rum 23.5, Hungary 21.0,
Jerusalem 18.0.

**The trade road mends Byzantium.** Good play on Byzantium wins 38.0 ±3.4%, from 11.5, and is the
best style on 60% of its seeds (merchant play 26%). Taking the road away costs it 24 points. It
plays a different game, not merchant play under another name: war now pays on Byzantium (taken
away −12; it was +18 in round 15), and building pays most there of any house (−37 taken away,
research −14, slots −11). On Sicily the road is worth 11 points; on the other four houses, which
have little trade, it is inside the noise, as the commit's own read said it would be.

**Byzantium is at the ceiling, not clearly over it.** The gate reads 38.0 ±3.4; the fit, on other
seeds and the same commit, read 34.0 ±3.3 uncut. The two together are 36.0 ±2.4 over 400 seeds,
a point over 35 and inside the noise. The author's answer to a Byzantium over the ceiling is the
ceiling rule every house already has ("Handicap it", 2026-12-04): the fit cuts a house that wins
over 35% uncut, aiming at 33. On its own seeds it read 34.0, so it left Byzantium uncut. No cut was
set by hand. Round 17's fit, on the head with the boon, decides again by the same rule.

**The world is quieter, and timid play is punished less.** With half the rivals on the trade road
in their trading winters, every style survives about 5 points more often (careful 40.0 to 45.3,
strategic 47.7 to 52.8). After 1166, a careful realm alive is attacked by a stronger one in 54% of
runs (61% in round 15), and a tall one in 56% (65%). Good play declares 6.6 wars a run, from 8.4.
Jerusalem changes hands in 52.9% of runs (65.0). This is the only engine change between the two
rounds, so it is the cause; the refit cuts touch only the player's house.

**The author's rule holds on the point estimate on every house, and past the noise on fewer.**
Strategic play is ahead of careful, wide and the blob on all six houses. Past the noise it is
ahead of careful on three (Byzantium, Castile, Sicily; Rum +5.5 ±3.9 ~, Jerusalem +6.0 ±3.4 ~,
Hungary +4.5 ±3.3 ~), of wide on two (Byzantium, Castile), and of the blob on six. Pooled it is
12.8 ±1.5 points ahead of careful play. A quieter world forgives timid play: careful wins 15.3%,
from 14.0, and on Jerusalem 12.0 from 4.5 (Jerusalem also lost its boost, −7% to 0, at the refit).
Sitting still loses: passive play wins 2.8%.

**Hungary fell from 35.5 to 21.0.** Its cut barely moved (5% to 6%), and careful play fell with it
(24.5 to 16.5), so the house is weaker in the quieter world, not mis-played. The fit read 28.5 on
its own seeds at the same cut: the gap between the fit's seeds and the gate's, 7.5 points, is the
carried fault below, and is larger here than anywhere else.

**Building pays more than twice what it did.** Taken away it costs 10.2 ±1.5 (4.3 in round 15),
most of it on Byzantium. Tall play wins 12.0% and wide with no building 14.5%; neither wins alone.

**Pacts and fighting on fall inside the noise** (−1.5 ±1.5 ~, −1.6 ±0.9 ~): fewer wars, less to
gain from either. Marriage pays 7.2 ±1.5.

**The crown's cards pass the frame's five tests pooled; one house fails the first.** Each
succession answer is best on 27 to 39% of seeds pooled, each rising answer on 31 to 35%; no forced
answer beats judged play on Legacy past the noise (kin −0.05 ±0.01, release −0.03 ±0.01, the rest
~0). Over-reach cracks at 34.3 ±0.4% of rival successions over 1.25. Strategic play sees 3.24
succession and 0.64 revolt cards a run, 10 or fewer in 98.6%. On Byzantium buying the oaths is best
on 56% of seeds, so one answer is best on most, and it wins 45.0 against judged play's 38.0 (not
paired, about 1.4 SE), while good play rides at 96.3% of its successions everywhere. These cards
still stop the year at every succession; the quiet succession (6cbe255) changes that, and round 17
measures it.

**Holy wars** stay paced: 3.68 crusades and 2.98 jihads a century; 88.3% of runs have 2 to 5
crusades and 75.7% 2 to 5 jihads. Each answer to a call is best on 24 to 26% of seeds; patronage
is inside the noise on all four Latin houses.

**Objectives** cost good play 1.7 ±0.9 ~ pooled, inside the noise (2.8 in round 15); Hungary −8.5
±3.9 and Byzantium −4.5 ±2.2 pay most. The author accepted the cost (2026-12-04).

**The core.** Authority is worth 21.0 points of good play's lead over the blob (+25.0 with, +4.0
without; 16.6 in round 15).

**Claims 3 and 4 hold.** 85.6% of strategic runs alive in 1166 meet a crisis after it (94.6 in
round 15: the quieter world). With the player passive, 53% of other provinces change hands and 66%
of the realms of 1100 are gone.

**The determinism check** (`sim/check.js` on 577637e, 320 runs and 40 seeds a part):
deterministic, and every run ended and moved its clock. Of the 71 policy parts and world switches,
the new one, the trade road, changes 23 of 40 seeds against good play. Two were flagged as inert,
riding the realm (1 of 40) and putting risings down (1), for the reason round 15 gave: 577637e
predates the fix that tries those answers against another forced answer. Tried that way on the
same commit, riding against buying the oaths changes 37 of 40 seeds and putting down against
releasing changes 11 of 40 (80 paired runs each). The weakest of the rest are integrating a bound
realm (10, against dynastic play), the crown read (10, against good play), treating and releasing
risings (11 and 10), carrying the war's score into the talks (12) and erecting buildings (12 and
13).

**Founded houses** (`sim/difficulty.js`, a founder of 5/5/5 on each of the 50 thrones of 1100,
40 seeds an arm, **16,000 runs**, 5,346 s; `src/data/difficulty.js`, which the creation screen
reads). Strategic play wins between 0 and 88% at the standard level:
- 8 thrones are over 35%: Sicily 88, Pereyaslavl 73, Hungary 63, the Almoravids, the Empire and
  France 50, the Seljuks 48, England 38;
- 17 are between 10 and 35;
- 25 are under 10, and 7 of those never won in 40 seeds.

Round 15 had 10, 12 and 28, with 15 never winning. The quieter world lifts the weakest thrones
most. The author chose to leave the spread (2026-12-04).

**Carried:**
- Byzantium at the ceiling: 36.0 ±2.4 over the fit's and the gate's seeds. Round 17's fit decides
  by the ceiling rule.
- The fit and the gate run on different seeds and disagree by up to 7.5 points (Hungary 28.5
  against 21.0). A house within 2 SE of the floor or the ceiling should be fitted on more seeds.
- Strategic play's lead is inside the noise against careful play on three houses and against wide
  play on four.
- On Byzantium buying the oaths is best on most seeds; good play nearly always rides.
- Patronage inside the noise; pacts and fighting on now inside the noise.
- Founded thrones are not held to the floor and the ceiling (the author: leave the spread).

## R15 Round 15: the crown's cards, holy wars paced, the bargaining card (2026-12-04)

Full gate on eae6a57 with the cuts refitted on the same commit (`sim/hard.js`, 200 seeds a house,
**11,200 runs**, 3,832 s): 200 seeds per arm, **210 arms, 42,000 runs**. The gate resumed twice
across container restarts; the last 11,466 runs took 4,676 s on four cores, so the whole is about
4 h 50 min. ±1 SE, ~ inside 2 SE. It does not carry the trade road for good play (577637e), which
came after; round 16 measures that alone.

What changed since round 14, each on the author's word (SPEC, 2026-12-03):
- holy wars are paced (4c01d8f): Outremer's losses burn the Latin pool, and a faith rests twenty
  years after a call;
- a loser too weak to bargain gives what is asked; a stronger one bargains on a card, and the
  winner accepts or fights on (d4f359d);
- the crown's cards (`docs/FRAME-crown.md`, eae6a57): a succession waits on buy the oaths, grant
  to kin or ride the realm; provinces that rise wait on put down, treat or release. Rivals answer
  the same choice by their policy. One old rule changed with them: a succession's revolt pass
  covers only the realm that changed hands and its bound realms, not the whole world;
- the map's modes (e0d0c37) change no number.

| | Round 15 | Round 14 |
|---|---|---|
| Strategic wins, top three | **24.9 ±1.2%, 17.5 ±1.1%** | 24.6, 15.9 |
| Strategic ahead of careful, wide, blob (houses) | 5, **3**, 6 of 6 | 5, 5, 6 |
| Merchant wins, pooled | **14.3 ±1.0%** | 18.3 |
| Crusades, jihads a century | **3.58, 2.74** | 4.98, 3.50 |
| Runs with 2 to 5 crusades, jihads | **89.8 ±0.9%, 72.3 ±1.3%** | 41.7, 63.8 |
| Strategic minus blob, with and without authority | +20.1 ±1.3, +3.5 ±1.3 | +21.8, +6.9 |
| Careful minus blob, with and without authority | +9.2 ±1.1, +1.1 ±1.3 ~ | +12.2, +4.6 |
| Building, research, slots taken away | −4.3 ±1.5, −3.5 ±1.1, −0.3 ±0.6 ~ | −7.8, −4.4, −0.6 ~ |
| Trade, war, marriage taken away | 0.0 ±0.6 ~, **−5.3 ±1.6**, −5.3 ±1.4 | −0.8 ~, −1.1 ~, −5.3 |
| Pacts, fighting on taken away | **−5.4 ±1.4**, −2.3 ±1.0 | −2.5 ~, −7.3 |
| The crown read taken away | −0.1 ±0.7 ~ | −0.9 ~ |
| Objectives' cost to strategic play | **−2.8 ±1.0** | −1.8 ~ |

Strategic wins by house: Hungary 35.5, Sicily 35.0, Castile 32.0, Rum 23.0, Jerusalem 12.5,
Byzantium 11.5.

**The floor and the ceiling hold, but Byzantium is near the floor.** Every house is between 10%
and 35% within the noise. Byzantium fell from 16.5 to 11.5 (inside the noise of round 14, 1.4 SE
on different runs) while its fit, on other seeds, read 20.0 at no cut: the house is somewhere
between 10 and 20, and the next fault below is the floor.

**The crown's cards pass all five of the frame's tests.**

| Claim (`FRAME-crown.md`) | Pass | Round 15 |
|---|---|---|
| Each answer to a succession best on some seeds | 15% or more each, none on most | oaths 37%, kin 27%, ride 36% (pooled; every house between 16 and 42) |
| Each answer to a rising best on some seeds | the same | down 34%, treat 34%, release 32% |
| The bot's judgement not beaten by one forced answer | none ahead past the noise on Legacy | succession: oaths −0.01 ±0.01 ~, ride 0.00 ±0.01 ~, kin −0.08 ±0.01; risings: down and treat 0.00 ~, release −0.02 ±0.01 |
| Over-reach still cracks | 30% or more of rival successions over 1.25 lose land | **35.1 ±0.4%** (47.3 in round 14) |
| Cards stay few | 10 or fewer a century under strategic play | 3.17 succession and 1.04 revolt cards a run; 10 or fewer in 95.2 ±0.6% of runs |

Good play rides the realm at 93.6% of its successions, grants to kin at 2.8% and buys the oaths
at 3.6%. Forced to buy the oaths every time it does as well (−0.01 ~ Legacy), so riding is not
better, only the bot's habit; on Byzantium forced oaths read 17.0 against judged 11.5 (not
paired, inside the noise).

**But the cards hardly move a win.** On every house each forced answer is within 4 points of
judged play's wins, Byzantium's oaths (+5.5, not paired) apart, and every gap is inside the noise. Good play cracks at 13.6% of its successions: at most
of the 3.17 cards a run nothing much is at risk, and the three answers end alike. A card where
every answer ends alike is the "couple of buttons and next" the author ruled out. Counted (`riskWith` at each card, 60 centuries
of strategic play, 10 seeds a house, on 577637e): of 196 succession cards, **137 (70%) had no
province with any chance to rise**, 47 (24%) had risings the army could hold riding, and 12 (6%)
had land expected lost whatever was done. Recommended: the succession card stops the year only
when a province could rise; otherwise the report says the crown passed quietly. That would leave
about one succession card a century, each with something at stake. This needs the author's word.

**Holy wars are paced.** 3.58 crusades and 2.74 jihads a century; 89.8% of runs have 2 to 5
crusades (41.7 in round 14) and 72.3% 2 to 5 jihads. Jerusalem changes hands in 65.0%. The Phase 1
exit's crusade row passes. Each answer to a call is best on 24 to 26% of seeds pooled; patronage
is inside the noise on all four Latin houses.

**The rivals hold together better, and peaceful play pays for it.** With a succession's revolts
limited to the realm that changed hands, a rival over-reaching by 1.25 cracks at 35.1% of its
successions, not 47.3. The world stays stronger and the peaceful roads lose most: merchant play
fell from 18.3 to 14.3 pooled and from 37.0 to 23.0 on Byzantium (14 points, about 3 SE), and is
attacked by a stronger realm in 68% of runs alive in 1166. That cause is the likeliest, not
proven; the gate does not separate it from the holy-war pacing.

**War pays inside good play again, pooled; not on Byzantium.** Taken away it costs 5.3 ±1.6
points (−1.1 ~ in round 14): Hungary −21, Castile −13, Rum −11, but Byzantium **+18**. On
Byzantium good play still plays the wrong game: merchant play is its best single style on 68% of
seeds. The trade road (577637e, round 16) is the bot's answer. Correction to round 14, which said
good play "already weighs tall against wide": it does not; the policy has no such switch.

**Pacts pay; fighting on pays less.** Taking pacts away costs 5.4 ±1.4 (round 14's carried note,
"pacts do not pay", is closed). Fighting on in the talks pays 2.3 ±1.0, from 7.3: a weak loser now
gives what is asked without it.

**The author's rule holds against timid play and the blob, and only by a nose against wide
play.** Strategic play is ahead past the noise against careful on five houses (Byzantium +2.0 ~),
against the blob on six, and against wide on three: Castile +5.0 ±3.9 ~, Jerusalem +4.0 ±2.9 ~,
Hungary +6.5 ±4.3 ~ are ahead but inside the noise. Sitting still loses: passive play wins 2.7%.

**Building pays less.** Taken away it costs 4.3 ±1.5 (7.8 in round 14), still past the noise.
Tall play wins 12.3% and wide with no building 14.6%; neither wins alone.

**Objectives now cost good play** 2.8 ±1.0 points pooled (Hungary −8 ~, Byzantium −4.5 ±2.0).
Steering toward three aims takes wars good play would not otherwise choose. Carried.

**The core.** Authority is worth 16.6 points of good play's lead over the blob (+20.1 with, +3.5
without; 14.9 in round 14).

**Claims 3 and 4 hold.** 94.6% of strategic runs alive in 1166 meet a crisis after it. With the
player passive, 58% of other provinces change hands and 69% of the realms of 1100 are gone.

**The determinism check** (`sim/check.js` on eae6a57, 320 runs and 40 seeds a part): deterministic,
and every run ended and moved its clock. Of the 70 policy parts and world switches, two were
flagged as inert: riding the realm (it changed 2 of 40 seeds) and putting risings down (0). Neither
is decoration. The check's base is careful play, whose own judgement already rides and puts down
nearly always, so forcing either changes almost nothing. That was a fault in the instrument, fixed
with this round: those two answers are now tried against another forced answer. Riding against
buying the oaths changes 38 of 40 seeds, and putting down against releasing changes 8 of 40
(80 paired runs each, on 577637e). The weakest of the rest are folding a bound realm in (5, against
dynastic play), treating and releasing risings (5 each; careful play meets few risings), ignoring
the objectives (8) and carrying the war's score into the talks (10).

**Founded houses** (`sim/difficulty.js`, a founder of 5/5/5 on each of the 50 thrones of 1100,
40 seeds an arm, **16,000 runs**, 4,038 s; `src/data/difficulty.js`, which the creation screen
reads). Strategic play wins between 0 and 75% at the standard level:
- 10 thrones are over 35%: Sicily 75, Pereyaslavl 73, Kiev 55, Hungary and France 53, the Empire 50,
  Castile and the Almoravids 48, the Fatimids and England 43;
- 12 are between 10 and 35;
- 28 are under 10, and 15 of those never won in 40 seeds.

Round 14 had 8, 18 and 24, with 9 never winning. The spread widened at both ends. The floor and
the ceiling still bind only the six houses of 1100.

**Carried:**
- Byzantium: good play at 11.5%, near the floor; war costs it 18 points. Round 16 measures the
  trade road alone.
- The succession card stops the year when nothing is at risk, 70% of the time (above): for the
  author.
- Objectives cost good play 2.8 points.
- Strategic play's lead over wide play is inside the noise on three houses.
- The automatic holy-war answer; patronage inside the noise.
- The fit and the gate run on different seeds (Byzantium: 20.0 against 11.5 this round).
- Founded thrones are not held to the floor and the ceiling, and their spread widened: 28 of 50 are
  under 10%.

## R14 Round 14: the bot reads the crown, swayed land at 1/8, rivals bargain (2026-12-03)

Full gate on 0334110 with the cuts refitted on the same commit (`sim/hard.js`, 200 seeds a house,
**10,200 runs**): 200 seeds per arm, **174 arms, 34,800 runs**. The gate resumed once across a
container restart; the last 8,734 runs took 4,285 s on four cores, so the whole is about 4 h 45 min.
±1 SE, ~ inside 2 SE. It does not carry the holy-war pacing (4c01d8f) or the bargaining card
(d4f359d), which came after; round 15 measures those.

What changed since round 13, each on the author's word (SPEC, 2026-12-03):
- good play reads the crown's succession warning before it declares a war (the new "crown read"
  part, so the gate can take it away);
- a child heir rules through a regent;
- a rival that loses a war bargains as the player does: refuses, buys land back, or gives;
- swayed land counts 1/8 in Legacy, not 1/4; trade gold is not capped (the cap tried in f6c5706
  did not touch the fault and was dropped);
- the cuts refitted (Byzantium 0, Castile 4%, Sicily 23%, Rum 0, Jerusalem 0, Hungary 2%).

| | Round 14 | Round 13 |
|---|---|---|
| Strategic wins, top three | **24.6 ±1.2%, 15.9 ±1.1%** | 22.4, 13.8 |
| Strategic ahead of careful, wide, blob (houses) | **5, 5**, 6 of 6 | 4, 4, 6 |
| Merchant wins, pooled | **18.3 ±1.1%** | 23.9 |
| Crusades, jihads a century | 4.98, 3.50 | 5.07, 3.59 |
| Strategic minus blob, with and without authority | **+21.8 ±1.3, +6.9 ±1.3** | +20.8, +10.6 |
| Careful minus blob, with and without authority | +12.2 ±1.1, +4.6 ±1.3 | +11.3, +7.8 |
| Building, research, slots taken away | **−7.8 ±1.4**, −4.4 ±1.2, −0.6 ±0.6 ~ | −5.0, −2.9, −1.0 ~ |
| Trade, war, marriage taken away | −0.8 ±0.6 ~, **−1.1 ±1.6 ~**, −5.3 ±1.4 | −1.9, +6.6, −3.9 |
| Pacts, fighting on taken away | −2.5 ±1.4 ~, −7.3 ±1.2 | +1.1 ~, −6.3 |
| The crown read taken away (new) | −0.9 ±0.7 ~ | |
| Objectives' cost to strategic play | −1.8 ±1.1 ~ | −2.1 ~ |

Strategic wins by house: Hungary 36.5, Castile 29.5, Sicily 29.0, Rum 22.0, Byzantium 16.5,
Jerusalem 14.0.

**The floor and the ceiling hold.** Every house is between 10% and 35% within the noise; Hungary
reads 36.5 ±3.4. The fit and the gate agree to 2.5 points on every house this round (13.5 in
round 13) on different seeds; that is luck as much as a better fit, and the carried note stands.

**Merchant play is at the ceiling, not over it; on Byzantium it still beats good play.**

| House | Strategic | Merchant | Merchant minus strategic | War taken from strategic play | Merchant best single style, % of seeds (round 13) |
|---|---|---|---|---|---|
| Byzantium | 16.5 | **37.0** | +20.5 | +25 | 77 (95) |
| Sicily | 29.0 | **37.5** | +8.5 | +2 ~ | 42 (50) |
| Castile | 29.5 | 14.0 | −15.5 | −4 ~ | 10 |
| Rum | 22.0 | 4.0 | −18.0 | −6 ~ | 12 |
| Jerusalem | 14.0 | 10.0 | −4.0 | −3 ~ | 17 |
| Hungary | 36.5 | 7.0 | −29.5 | −21 | 6 |

Counting swayed land at 1/8 did what the 40-seed test said: merchant Byzantium fell from 54.0 to
37.0 and merchant Sicily from 48.5 to 37.5, each within the noise of the 35% ceiling. On Sicily
good play is now inside the noise of the merchant road once war is taken away (+2 ~), so the road
suits the realm and does not break it. On Byzantium the gap is still 20 points, and good play
with its wars taken away gains 25: good play on Byzantium is still playing the wrong game.

Reading the crown does not cure it. Taken away, the crown read costs 0.9 ±0.7 ~ pooled and moves
no house past the noise (Byzantium −5 ~). The bot now declines a war when its heir would crack,
but on Byzantium the cost of war is not mostly at succession: it is the frontier with Rum and
the ships and posts that war does not build. The next step is the bot's, not the rules': good
play on a house whose best road is trade should take it, as a player reading the ledger would.
Recommended for round 15: the strategic bot weighs the merchant road on its own seed (it already
weighs tall against wide), and the gate shows whether Byzantium's strategic win rises to meet
merchant's. No rule changes until that is measured.

**War pays nothing inside good play, pooled, and cuts both ways by house.** Taken away it moves
wins by −1.1 ±1.6 ~ (from +6.6): Byzantium gains 25, Hungary loses 21, the rest are inside the
noise. Fighting on in the talks still pays 7.3 ±1.2. Rivals that bargain did not make war pay
less for the player: Castile, Rum and Jerusalem lose 4 to 7 points without fighting on.

**The author's rule holds on five houses of six against each road.** Strategic play is ahead past
the noise against careful on all but Jerusalem (+6.0 ±3.1 ~), against wide on all but Castile
(+7.5 ±3.9 ~), and against the blob on all six. Sitting still loses: passive play wins 4.3%.

**Building pays more; tall and wide-without-building stay above zero.** Taking building away costs
good play 7.8 ±1.4 points (5.0 in round 13). Tall play wins 14.8% and wide with no building 11.2%;
each is under two thirds of good play, and tall is never the best single style on more than 23% of
a house's seeds (Rum). Neither wins alone in the author's sense.

**The core.** Authority is worth 14.9 points of good play's lead over the blob (+21.8 with, +6.9
without), from 10.2 in round 13.

| Style | Survival with authority, minus without | Wins with, without |
|---|---|---|
| Strategic | +11.5 ±1.6 | 24.6, 26.8 |
| Wide | +6.8 ±1.7 | 14.4, 20.3 |
| Careful | +4.8 ±1.5 | 15.0, 24.5 |
| Blob | **−8.6 ±1.7** | 2.8, 19.9 |

The blob is deposed in 11% of runs and wins 2.8%. Every style still wins more when nobody
has authority, for the reason given in round 13 (a bigger board for everyone).

**Claims 2 to 4 hold.** A rival whose load is over 1.25 times its heir's authority loses land at
47.3 ±0.4% of successions (2.53 provinces and vassals each); under 0.75 it is 0.5% or less.
Strategic play cracks at 15.3% of its successions (16.4 in round 13; the regent and the crown read
together), merchant at 2.3%. 93.4% of strategic runs alive in 1166 meet a crisis after it. With
the player passive, 57% of other provinces change hands and 68% of the realms of 1100 are gone.

**The holy war** (the pacing of 4c01d8f is not in this round). 4.98 crusades and 3.50 jihads a
century; 41.7% of runs have 2 to 5 crusades, 63.8% 2 to 5 jihads; Jerusalem changes hands in
64.3%. The automatic answer is within a point of "fight at home" on every house but Hungary (equal on
Sicily and Jerusalem); on Castile sending a tenth wins 40.0 against 29.5 for it (not paired). Patronage is inside
the noise on every Latin house but Hungary (+4.0 ±1.7).

**The determinism check** (`sim/check.js`, 320 runs and 40 seeds a part): deterministic, every run
ended and moved its clock, and every one of the 64 policy parts and world switches changes the end
state. The weakest are folding a bound realm in (7 of 40 seeds, against dynastic play), building
in slots at all (9) and the terms asked (carry 10, annex 11).

**Founded houses** (`sim/difficulty.js`, a founder of 5/5/5 on each of the 50 thrones of 1100,
40 seeds an arm, **16,000 runs**, 5,075 s; `src/data/difficulty.js`, which the creation screen
reads). Strategic play wins 0 to 73% at the standard level: 8 thrones over 35% (Sicily 73,
Pereyaslavl 70, the Almoravids 63, France 55, Kiev 53, Castile and the Seljuks 43, England 38),
18 between 10 and 35, and 24 under 10 (9 never won in 40). Round 13 had 9, 14 and 27. The floor and
the ceiling still bind only the six houses of 1100.

**Carried:**
- Good play on Byzantium does not take the merchant road that wins it 20 points more (above).
  Round 15 teaches the bot to weigh it.
- The automatic holy-war answer never sends men from a house with a frontier of another faith.
- Pacts of peace do not pay inside good play (−2.5 ±1.4 ~, now the right sign).
- The fit and the gate run on different seeds; they agreed this round, and may not next.
- Founded thrones are not held to the floor and the ceiling.
- Round 15 measures the holy-war pacing (4c01d8f) and the bargaining card (d4f359d).

## R13 Round 13: the deeper game, and every house between 10% and 35% (2026-12-03)

Full gate on d3824a1 with the fitted harder starts of 1a5caac: 200 seeds per arm, **168 arms,
33,600 runs**. The gate kept every run on disk and resumed across four container restarts; the
last 6,810 runs took 2,689 s on four cores, so the whole is about 3 h 40 min. ±1 SE, ~ inside
2 SE.

What changed since round 12, each on the author's word (SPEC, 2026-12-02):
- spare authority pays: a province grows faster by the share of authority its realm leaves unused;
- peace talks: the war's score buys the terms, for the winner and the loser, and a side may fight on;
- trade is a deeper, slower investment (posts grow three levels, routes take ships or caravans);
- diplomacy: alliances and pacts of peace;
- the court draws from 27 kinds of matter, with capped repeats and chains;
- councillors serve longer;
- wealth's upper levels cost more;
- two turns' rest between wars, not eight, and a truce of five years with the realm just fought;
- the holy war elects its leader and its contingents leave home;
- Jerusalem's besieged capital counts in the talks, and more pilgrims come;
- a floor of 10% and a ceiling of 35% for strategic play on every house's standard start (Castile
  cut 6%, Sicily 23%).

| | Round 13 | Round 12 |
|---|---|---|
| Strategic wins, top three | **22.4 ±1.2%, 13.8 ±1.0%** | 32.5, 21.6 |
| Strategic ahead of careful, wide, blob (houses) | **4, 4**, 6 of 6 | 5, 5, 5 |
| Merchant wins, pooled | **23.9 ±1.2%** | (below strategic) |
| Crusades, jihads a century | 5.07, 3.59 | 5.78, 3.22 |
| Strategic minus blob, with and without authority | **+20.8, +10.6** | +31.5, +31.1 |
| Careful minus blob, with and without authority | +11.3, +7.8 | +7.0, +15.8 |
| Building, research, slots taken away | **−5.0 ±1.4**, −2.9 ±1.2, −1.0 ±0.6 ~ | −17.5, −4.9, −1.1 ~ |
| Trade, war, marriage taken away | −1.9 ±0.6, **+6.6 ±1.7**, −3.9 ±1.4 | −4.8, −14.4, −7.3 |
| Pacts, fighting on taken away (new) | +1.1 ±1.5 ~, −6.3 ±1.2 | |
| Objectives' cost to strategic play | −2.1 ±1.1 ~ | −0.8 ~ |

Strategic wins by house: Hungary 34.5, Castile 28.0, Sicily 27.5, Rum 17.0, Jerusalem 15.5,
Byzantium 12.0.

**The floor and the ceiling hold.** Every house is between 10% and 35% on the gate's seeds.
Byzantium sits nearest the floor (12.0 ±2.3). The fit (`sim/hard.js`, its own 200 seeds a house)
and the gate disagree by more than their errors on two houses: Rum 30.5 in the fit and 17.0 here,
Hungary 26.5 and 34.5. Two sets of 200 seeds pin a house's win to about ±5 points, not the ±3 the
error suggests: the seed draws the map's luck, and a few seeds carry a house.

**Merchant play beats good play on two houses.** This is the round's fault.

| House | Strategic | Merchant | Merchant minus strategic | War taken from strategic play |
|---|---|---|---|---|
| Byzantium | 12.0 | **54.0** | +42.0 | +41 |
| Sicily | 27.5 | **48.5** | +21.0 | +21 |
| Castile | 28.0 | 17.5 | −10.5 | −6 ~ |
| Rum | 17.0 | 4.5 | −12.5 | −5 ~ |
| Jerusalem | 15.5 | 6.0 | −9.5 | −2 ~ |
| Hungary | 34.5 | 13.0 | −21.5 | −10 |

On Byzantium and Sicily the merchant bot wins over the 35% ceiling, and strategic play with its
wars taken away gains exactly what merchant play leads by. Merchant play is the best single style
on 95% of Byzantium's seeds and 50% of Sicily's. The author's word of 2026-11-30 allows a road
that suits a realm ("unless it's game breaking, it's fine"); a road that wins 54% where the
ceiling is 35% is the case it leaves out. Put to the author.

The cause, from a trace (Byzantium, seed 1, both styles): the same three rulers die by 1107 in
both runs. The strategic bot had declared on Rum in its first winter, annexed a province and bound
a vassal. Its third ruler started on 17 authority, and 7 provinces and 2 vassals broke away in
one turn; it ended on 8 provinces, Legacy 1.50, rung 8. The merchant bot
kept its load at 44, lost nothing at those successions, and ended on 17 provinces, Legacy 2.47,
rung 6. Spare authority now pays (2026-12-02), so a realm that stays light grows. The strategic
bot does not read the succession risk the crown now shows the player (`successionRisk`,
2026-12-03): it goes to war with an old ruler and a load the heir cannot hold. That is a bot
fault before it is a design fault. Recommended: the strategic bot reads the crown's warning
before a war, as a player would, and round 14 measures it.

**The author's rule is weaker.** Strategic play is ahead past the noise on four houses against
careful (Byzantium +1.5 ±2.7 ~, Castile +7.0 ±3.9 ~), four against wide (Castile +3.0 ±3.7 ~,
Rum +0.5 ±3.2 ~) and six against the blob. Sitting still still loses: passive play wins 1.8%.

**Building pays less; tall and wide-without-building are back above zero.** Taking building away
costs good play 5.0 ±1.4 points, from 17.5. Tall play wins 12.7% (3.8 in round 12) and wide play
with no building 10.6% (0.9). Neither wins alone in the author's sense: each is about half of
good play, and tall play is never the best single style on more than 20% of a house's seeds. Both
rose because a light realm now grows faster (spare authority) and because good play itself was cut
by the ceiling. Watch it in round 14; not yet a fault.

**War no longer pays inside good play, pooled.** Taken away, it adds 6.6 ±1.7 points, from a cost
of 14.4. That is Byzantium and Sicily (above); on Hungary war still pays 10 points, and fighting on
in the peace talks pays 6.3 ±1.2 pooled (Castile 12, Jerusalem 10, Hungary 11).

**The core.** Authority is worth 10.2 points of good play's lead over the blob (+20.8 with, +10.6
without), from 0.4 in round 12: spare authority paying brought it back.

| Style | Survival with authority, minus without | Wins with, without |
|---|---|---|
| Strategic | +11.3 ±1.6 | 22.4, 24.4 |
| Wide | +5.4 ±1.8 | 13.9, 19.6 |
| Careful | +4.2 ±1.5 | 12.8, 21.7 |
| Blob | **−9.9 ±1.7** | 1.6, 13.8 |

Authority keeps good play alive and breaks the blob: with it the blob is deposed in 13% of runs
and wins 1.6%. Every style still wins a little more on the same seeds when nobody has authority;
without it every realm, the rivals too, holds more land (10.1 provinces at most against 7.2 to
7.8), and a bigger board pays the player's Legacy. Careful play wins more without authority
(21.7 against 12.8): the author's word of 2026-12-02 is that the game rewards growth, not
waiting, so this is not a fault.

**Claims 2 to 4 hold.** A rival whose load is over 1.25 times its heir's authority loses land at
48.3 ±0.5% of successions (2.57 provinces and vassals each); under 0.75 it is 0.5% or less. Strategic
play cracks at 16.4% of its successions, merchant at 2.2%. 95.0% of strategic runs alive in 1166
meet a crisis after it. With the player passive, 54% of other provinces change hands and 64% of
the realms of 1100 are gone.

**The holy war.** 5.07 crusades and 3.59 jihads a century; Jerusalem changes hands in 67.4% of
runs. The bot's automatic answer is the same as "fight at home" on every house, to the decimal: its
rule sends home any realm with a frontier of another faith that is more than six marches from the
target, and Castile, Sicily and Hungary always are. On Castile sending half wins 38.5 against
28.0 for the automatic answer, and on Hungary refusing wins 42.5 against 34.5. Patronage of an
order is inside the noise on every Latin house now (Castile −3.5 ±3.2 ~, from −8.5).

**The matters** (`sim/matters.js`, strategic play with each answer forced, 40 seeds × 6 houses,
240 runs an arm, **16,800 runs**, paired by seed). 26 kinds, 69 answers:
- Every answer is best on 27% to 56% of seeds; none is best on most, and none is dominated.
- No forced answer beats the bot's judgement on Legacy past the noise.
- Five answers fall short of it past the noise: tithing the clergy −0.20 ±0.08, forbidding a raid
  −0.19 ±0.08, ignoring a threat −0.16 ±0.07, escorting pilgrims −0.17 ±0.07 and declining a
  loan −0.12 ±0.05.
- The same five win more often than judged play (24.6 to 27.1% against 20.8%; each ±2.8, not
  paired). They lower the mean by a few large losses and raise the win on the rest. They are
  choices with a real cost and a real chance, which is what a matter should be.
- `gate:check` over 320 runs is deterministic, and every policy part and world switch changes the
  end state. The weakest are which building is raised (9 of 40 seeds) and the terms asked
  (annex 6, carry 7).

**Founded houses** (`sim/difficulty.js`, a founder of 5/5/5 on each of the 50 thrones of 1100,
40 seeds an arm, **16,000 runs**; `src/data/difficulty.js`, which the creation screen reads).
Strategic play wins 0 to 63% at the standard level: 9 thrones over 35% (Pereyaslavl 63, Sicily 60,
the Almoravids 58, France and Kiev 55, Castile 45, the Fatimids and the Seljuks 43, England 38),
14 between 10 and 35, and 27 under 10 (9 never won in 40). The floor and ceiling were set for the
six houses of 1100 and not for founded thrones; the creation screen tells the player how each
fares in words. Each throne's harder levels are now sized to it, as the houses' are.

**Carried:**
- Merchant play wins 54% on Byzantium and 48.5% on Sicily, over the ceiling (above). The
  author: teach the bot and cap trade in the same round (SPEC 2026-12-03). A test on those two
  houses (40 seeds a setting) found the merchant road wins through the Legacy of its posts' sway,
  not their gold: capping trade gold at the land's dues left merchant Byzantium at 55%, and at half
  of them at 67.5%; counting swayed land at 1/8 instead of 1/4 brought it to 37.5% and Sicily's to
  27.5%, with good play inside the noise. Round 14 counts sway at 1/8.
- The strategic bot did not weigh the coming succession before a war (above). Round 14 has it read
  the crown's warning.
- The automatic holy-war answer never sends men from a house with a frontier of another faith.
- Pacts of peace do not pay inside good play (+1.1 ±1.5 ~).
- Objectives cost Hungary 8.5 ±4.4 ~ and good play 2.1 ±1.1 ~ pooled.
- The fit and the gate disagree by up to 13.5 points on a house; the fit should run on more seeds,
  or on the gate's own.
- Founded thrones are not held to the floor and the ceiling (above).

## R12 Round 12: advances twice as strong (2026-12-02)

Full gate on 0f26538: 200 seeds per arm, **156 arms, 31,200 runs** (10,083 s on four cores).
±1 SE, ~ inside 2 SE. One change since round 11: every advance's effect is doubled, except
research speed and the walls' height cap (round 11 found that learning did not pay).

| | Round 12 | Round 11 |
|---|---|---|
| Strategic wins, top three | **32.5 ±1.4%, 21.6 ±1.2%** | 33.8, 22.4 |
| Strategic ahead of careful, wide, blob (houses) | 5, 5, 5 of 6 | 5, 5, 5 |
| Crusades, jihads a century | 5.78, 3.22 | 5.57, 2.80 |
| Strategic minus blob, with and without authority | +31.5, +31.1 | +32.9, +31.3 |
| Careful minus blob, with and without authority | +7.0, +15.8 | +9.8, +17.7 |
| Building, research, slots taken away | −17.5, **−4.9 ±1.0**, −1.1 ±0.7 ~ | −17.8, −0.9 ~, −1.3 ~ |
| Trade, war, marriage taken away | −4.8, −14.4, −7.3 | −5.6, −15.3, −7.8 |
| Objectives' cost to strategic play | −0.8 ±1.0 ~ | −0.9 ~ |

Strategic wins by house: Sicily **83.5**, Rum 29.5, Byzantium 28.5, Hungary 26.5, Castile 25.5,
Jerusalem 1.5.

**Learning pays now.** A realm that learns nothing all century wins 4.9 ±1.0 fewer. Byzantium,
Castile and Sicily each lose 8 and Hungary 5 (each past the noise); Rum and Jerusalem do not
move. Good play's own wins did not rise (32.5 against 33.8, inside the noise), because the rivals
learn too.

**The rest held:**
- The author's rule: strategic play is ahead past the noise on five houses against each of
  careful, wide and blob. Jerusalem is inside it (+1.5 ±0.9 each).
- Building pays and does not win alone: building taken away −17.5; tall play wins 3.8%; wide play
  with no building wins 0.9%.
- Slots still pay a little (−1.1 ±0.7 ~). Which building the bot judges against the first
  that can be raised is +1.0 ±0.7 ~ (Castile +3).
- Merchant play is still the best single style on 89% of Byzantium's seeds; strategic play is
  best there on 59% against merchant's 38% (the author's word of 2026-11-30 covers it).

**The core.** Authority is worth 0.4 points of good play's lead over the blob (+31.5 with,
+31.1 without). It adds survival:

| Style | Survival with authority, minus without |
|---|---|
| Strategic | +9.3 |
| Wide | +7.9 |
| Blob | +7.0 |
| Careful | +3.3 |

It is still what lets wide play win (12.5% with, 6.3% without). Careful play still wins more
without it: 16.5% against 8.0% on the same seeds. Without authority the careful bot holds 8.0
provinces at most against 6.6 with: it waits for authority to spare before a war, and nothing
pays it for the room it keeps. Put to the author.

**Carried:**
- Sicily 83.5%, 69% in the top three. It is the tutorial start, and far too easy for that.
- The top three is 21.6% against the author's 10%.
- The holy war's automatic answer is the worst on Castile: 25.5% against 31.0 sending a tenth.
- Patronage of an order costs Castile 8.5 ±2.9.
- Jerusalem: strategic play wins 1.5%.

## R11 Round 11: research and building slots (2026-12-01)

Full gate on a5582db: 200 seeds per arm, **156 arms, 31,200 runs** (10,215 s on four cores).
±1 SE, ~ inside 2 SE. What changed since round 10:
- step 3: twenty advances and building slots (DESIGN §21);
- a win needs the top quarter of the ladder, not the top third (the author's word, SPEC 2026-12-01);
- every realm raises a building only from gold it can spare;
- Legacy counts wealth grown since 1100 at half weight (the author's word);
- every building's effect on its province is tripled.

The last three are the fixes this round found; each is below.

| | Round 11 | Round 10 |
|---|---|---|
| Strategic wins, top three | **33.8 ±1.4%, 22.4 ±1.2%** | 41.0, 24.2 (top third) |
| Strategic ahead of careful, wide, blob (houses) | 5, 5, 5 of 6 | 5, 5, 6 |
| Crusades, jihads a century | 5.57, 2.80 | 5.14, 2.65 |
| Strategic minus blob, with and without authority | +32.9, +31.3 | +32.0, +29.5 |
| Careful minus blob, with and without authority | +9.8, +17.7 | +10.3, +18.3 |
| Building, trade, war, marriage taken away | **−17.8**, −5.6, −15.3, −7.8 | −6.7, −6.1, −15.6, −4.9 |
| Research, slots taken away | **−0.9 ±1.0 ~**, −1.3 ±0.7 ~ | (not built) |
| Objectives' cost to strategic play | −0.9 ±1.0 ~ | −1.1 ±1.1 ~ |

Strategic wins by house: Sicily **84.5**, Byzantium 32.5, Castile 29.5, Rum 29.5, Hungary 26.0,
Jerusalem 1.0.

The author's rule holds. Strategic play is ahead past the noise on five houses against each of
careful, wide and blob. Jerusalem is the one inside the noise on all three (+1.0 ±0.7 each):
strategic play survives 9.5% of its runs there.

The pooled win, 33.8%, is near the author's 30%. The top three, 22.4%, is twice his 10%: Sicily
puts 74.5% of its runs there, and the other houses 3.5 to 21%.

### The first gate on step 3 found the bots' building cost good play

The first full gate on step 3 (a7257b8, 30,000 runs) found the fault. Taking building slots away
*added* 11.6 ±1.5 points to good play's wins.

The cause was the raise rule. Every realm raised a building whenever 25 gold was left after the
winter's other building. The court pays raising early (after piety and building, before raising
troops, walls, posts and patronage), so a raise starved what came after it.

The player's own reserve, tested on the same 60 seeds a house (360 runs an arm):

| Gold the player keeps before raising | Strategic wins |
|---|---|
| 25 (the rule as it was) | 37.5% |
| 80 | 46.1% |
| 120 | 46.9% |
| never raises | 46.1% |

Every realm now keeps `D.raiseSpare` (80) before it raises, plus 20 for a cautious temperament
(80a676d). With every realm on that rule, slots moved good play by +1.1 ±1.3: no longer a cost,
not yet a gain.

### Building never paid in Legacy

Legacy counted every province at its 1100 wealth, so a level gained paid only in income. A mill
was the slowest way to buy that. Put to the author with two remedies, he answered: "I agree, go
with 2". Legacy now counts each province at its 1100 wealth plus half of every level gained
since (`D.grownWeight`, 7e8506e).

Only Legacy and the win read it, so play is unchanged and only the scoring moved. On the same
360 runs an arm:

| Style | Old scoring | New scoring |
|---|---|---|
| Strategic | 35.3% | 36.9% |
| Careful | 13.1% | 10.3% |
| Tall | 0.8% | 4.2% |
| Blob | 5.6% | 0.3% |

Building taken away now costs good play 20.3 ±2.4 points on those runs.

Still, slots moved nothing (−0.3 ±1.1). The test was whether the bot built badly or the buildings
were weak:
- **The bot's taste:** raising from 40 gold instead of 80 cost 11.7 ±2.4. Leaning to growth
  buildings moved −0.8 ±1.3 ~.
- **The buildings:** they were weak for their price. A level of wealth costs 24 to 36 gold and
  pays at once. A mill added about half a level in a century.

Every building's effect on its own province is now three times as large; realm-wide effects
(authority, regiments, cheaper troops) are unchanged (a5582db). With slots against without, on
the same 360 runs:

| Building effects | With slots | Without | Gain |
|---|---|---|---|
| doubled | 35.0% | 33.6% | +1.4 ±1.5 |
| tripled (taken) | 38.1% | 34.2% | +3.9 |

The silk workshop is doubled only. Tripled, it alone lifted Byzantium from 33% to 47%, and
`FRAME-buildings.md` says no house's own building decides the game. Doubled, it still pays more
than a market, which costs less.

### What the full gate says about step 3

- **Building pays most of any part:** −17.8 ±1.3 taken away (Byzantium −30, Sicily −26, Castile
  −20). Tall play, building alone, wins 4.0%; wide play with no building 1.4%. Building pays
  inside good play and does not win alone, as the rule asks.
- **Slots pay a little:** −1.3 ±0.7, just inside two SE. Sicily (−4) is the one house past the
  noise.
- **Which building the bot chooses does not matter:** its judgement against the first that can be
  raised is +0.1 ±0.8 ~. The choice is the player's, and a player may choose better than the bot;
  but the bot's judgement does not show that the choice matters.
- **Research does not pay: a fault.** A realm that learns nothing all century wins 0.9 ±1.0 ~
  fewer (−4.7 ±1.2 in the first gate, before the fixes above). No house is past the noise.
  Strategic play learns 7.5 advances; the largest effects were 6% more income and 25% faster
  growth.

**The fix taken: every advance's effect is doubled**, except research speed and the walls' height
cap. Research speed stays so that a century still learns about the author's seven: strategic play
learns 8.2 on 24 centuries (7.5 before).

Measured on 60 seeds a house (360 runs an arm), every realm at the same strength, the player's
learning taken away against the same seeds:

| Advances | Strategic wins | Learning nothing costs |
|---|---|---|
| as built | 37.5% | 5.3 ±1.8 |
| doubled (taken) | 36.9% | 9.2 ±2.0 |
| tripled | 36.4% | 10.6 ±2.1 |

These runs scaled research speed too; the change taken does not. Good play wins no more, because
the rivals learn too; what moves is how much learning is worth. At the as-built strength these
seeds put it higher (5.3) than the full gate did (0.9 ±1.0): two samples about two SE apart.
Round 12 measures the change on the full gate: learning nothing then costs 4.9 ±1.0.

### Byzantium and Sicily

**Byzantium fell 12.5 points** (45.0 to 32.5) under the stricter ladder. Merchant play is the
best single style on 91% of its seeds (86% in round 9). The author's word of 2026-11-30 covers it:
strategic play is still best there on 62% of seeds against merchant's 35%. Trade taken away costs
Byzantium 25 points; doubled silk put it at 32.5, against 30.5 in the first gate.

**Sicily** wins 84.5% and puts 74.5% in the top three. It is the tutorial start, and still far
too easy for that. Hard mode is measured below.

### The core, after step 3 (the author: re-examine it once step 3 is measured)

Authority is worth **1.6 points** of good play's lead over the blob: +32.9 with it, +31.3
without. That has fallen each round: 10.1 in round 9, 2.5 in round 10.

What authority still does is keep realms alive:
- it adds 7.8 ±1.4 points of survival to strategic play, 8.1 to wide and 8.9 to blob;
- it is what lets wide play win at all (14.2% with it, 6.4% without);
- careful play does better without it: 18.7% against 10.8%, so the gap over the blob reverses
  (+9.8 with authority, +17.7 without).

So authority now decides who holds what they take, not who wins. A careful realm pays for it and
gains nothing it does not already have. The rule is not to tune the core without the author's
word; put to him.

### Carried

- The holy war's automatic answer is still the worst on Castile: 29.5% against 37.5 sending half.
  Patronage of an order costs Castile 8.0 ±3.5.
- Byzantium's aims now cost it 8.5 ±2.7, a new fault; pooled they cost −0.9 ~.
- Jerusalem: strategic play wins 1.0%.


Full gate on 1618c3c (fa30bd1 since is a speed-up only; the golden set holds it): 200 seeds per
arm, **138 arms, 27,600 runs** (9,894 s on four cores). ±1 SE, ~ inside 2 SE. What changed since
round 9: wars end when decided, not after two years, and sieges go twice as fast (the playtest,
SPEC 2026-12-01); every realm decides every half-year, the council runs on judgement and matters
wait a turn (step 1); armies are pieces on the map, raised by war, marched by order or by the
general's judgement, fighting where they meet (step 2, DESIGN §20).

| | Round 10 | Round 9 |
|---|---|---|
| Strategic wins, top three | **41.0 ±1.4%, 24.2 ±1.2%** | 33.1, 15.3 |
| Strategic ahead of careful, wide, blob (houses) | 5, 5, 6 of 6 | 4, 5, 6 |
| Crusades, jihads a century | 5.14, 2.65 | 3.33, 2.60 |
| Strategic minus blob, with and without authority | +32.0, +29.5 | +29.1, +19.0 |
| Careful minus blob, with and without authority | +10.3, +18.3 | +10.8, +12.7 |
| Building, trade, war, marriage taken away | −6.7, −6.1, **−15.6**, −4.9 | −6.8, −7.8, −2.5 ~, −6.2 |
| Objectives' cost to strategic play | −1.1 ±1.1 ~ | −0.7 ±0.9 ~ |

Strategic wins by house: Sicily **88.5**, Byzantium 45.0, Castile 39.0, Hungary 36.5, Rum 33.5,
Jerusalem 3.5. The author's rule holds: strategic play is ahead past the noise of careful on five
houses, of wide on five, of blob on six. Jerusalem is the one inside the noise (+1.5 ±1.5 over
careful, +2.5 ±1.5 over wide): nearly every Jerusalem run is lost to the crusade's war whatever
the style (survival 8 to 14%).

**War pays now.** Taking war away from good play costs 15.6 ±1.5 points, against 2.5 in round 9.
Wars end when they are decided, a battle counts toward the peace, and sieges are faster, so a
war is cheaper and more often won (strategic play: 9.5 declared, 8.8 won, 3.9 lost a century;
round 4's record had 8.7, 6.8, 3.0). The war is the lever good play pulls hardest.

**Strategic play rose 8 points, and the armies are not why.** The same 30 seeds a house (180 runs
a version, about ±3.6) at each commit since round 9: 37.8% on round 9's rules, 40.0% after the
playtest's war fix, 43.9% after one kind of turn, 40.0% with armies. Each step adds a little;
faster, more decisive wars and a realm that acts every half-year both reward good play more than
they reward the rivals' temperaments.

**The core shrank.** Authority is worth 2.5 points of good play's lead over the blob (+32.0 with
it, +29.5 without), from 10.1 in round 9. Wide play still leans on it (22.5 with, 14.3 without),
and every style survives 6 to 11 points more with it. Careful play's reversed gap widened (19.3
with authority, 25.3 without: −6.0). The CLAUDE.md rule is not to tune the core away without
the author's word; it moved with the turn, not with a tuning, and is put to the author.

**Byzantium fell 20 points** (64.5 to 45.0) and merchant play there from 52.0 to 17.5: its wars
are against Rum and the Turks, who raise twice the riders, and a war that ends when it is decided
ends against it more often. **Sicily rose** to 88.5 (73.0). Castile, Hungary and Rum each rose 14
to 18 points.

**Holy wars are more frequent:** 5.14 crusades a century (3.33), 1.35 of them called by
Byzantium. Jerusalem changes hands in 74% of runs, 1.16 times on average. The automatic answer
is still the worst on Castile (39.0 against 45.5 sending half).

**Tried, did not move strategic play's wins past the noise** (20 to 30 seeds a house, paired):
one province a peace instead of two, truces of 15 years instead of 10, half again the fear of a
conqueror, sieges at three quarters' speed, 65% and 80% of rivals playing strategically instead
of 50%. Each moves the rivals as much as the player. A higher Legacy bar (1.2 to 1.4) moves wins
by under one point: good play's winners stand well above it, and what decides a win is the
ladder. A stricter place on the ladder (18 houses) would: the top quarter (5) gives 33.9%, the
top fifth (4) 27.2% on the same 30 seeds, where the top third (6) gives 40.0%. Neither moves the
top three (23.3%). Put to the author; nothing is changed.

`gate:check` on 1618c3c: deterministic over 320 runs; every part and switch changes the end
state, 54 of 54. The fewest: annexing or carrying the terms of a peace (8 of 40 seeds each).

**Open, carried:** strategic wins 41% and top three 24%, against about 30% and 10%; Sicily
88.5%; the core's shrinking and careful play's reversed gap; the holy war's automatic answer on
Castile; Jerusalem near unwinnable for the bot.

## R9 Round 9: troops (2026-11-30)

Full gate on 4287983 (the rules since are unchanged): 200 seeds per arm, **138 arms, 27,600
runs** (7,690 s on four cores). ±1 SE, ~ inside 2 SE. What changed: men-at-arms regiments
(`FRAME-army`, built; §8 says how they differ from the frame); good play raises them for a war
and pays them off at peace; a founded house's Legacy is measured against its own start, with a
floor of 2 holdings, not 6 (the remedy carried from round 7).

| | Round 9 | Round 8 |
|---|---|---|
| Strategic wins, top three | 33.1 ±1.4%, 15.3 ±1.0% | 33.3, 14.5 |
| Strategic ahead of careful, wide, blob (houses) | 4, **5**, 6 of 6 | 4, 6, 6 |
| Crusades, jihads a century | 3.33, 2.60 | 3.01, 2.75 |
| Strategic minus blob, with and without authority | +29.1, +19.0 | +33.1, +29.2 |
| Careful minus blob, with and without authority | +10.8, +12.7 | +14.8, +21.6 |
| Building, trade, war, marriage taken away | −6.8, −7.8, −2.5 ~, −6.2 | −7.3, −11.1, −2.3 ~, −8.2 |
| Objectives' cost to strategic play | −0.7 ±0.9 ~ | −2.3 ±0.9 |

Strategic wins by house: Sicily **73.0**, Byzantium 64.5, Castile 22.5, Hungary 19.5, Rum 15.5,
Jerusalem 3.5. The author's rule holds: strategic play is ahead of careful past the noise on four
houses (Jerusalem +2.0 ±1.6 and Hungary +5.5 ±3.2 inside it), of wide on five (Castile +5.0
±3.2 inside it), of blob on all six.

**What the troops did.** The core grew. Authority is now worth 10.1 points of good play's lead
over the blob (+29.1 with it, +19.0 without), against 3.9 in round 8 (+33.1, +29.2). With
regiments for sale an army is easier to buy; what gold cannot buy is authority. The paired
measure of the regiments themselves is `FRAME-army` §8 (600 centuries: recruiting for war only
34.0%, judged 32.0%, none 31.7%); no type is best on most seeds and none is useless.

**Sicily rose 16 points** (57.0 to 73.0) and is now the easiest throne. It is the tutorial
start, so easiest is right; 73% is more than a tutorial needs. Its aims no longer cost it (−4.0
±2.0, from −11.0). Not yet traced: the likeliest cause is the Normans' own type, heavy horse,
at its doubled edge in pitched battles. A trace comes before any change.

**Careful play's reversed authority gap narrowed** (careful wins 14.8% with authority, 21.0%
without: −6.2, round 8 −6.8 at 14.9 and 23.3). Still reversed, still not traced.

**The holy war's automatic answer is the worst one on Castile**: forced answers won 32.0 ±3.3
sending half, 29.0 a tenth, 27.5 refusing, against 22.5 ±3.0 for the bot's own choice. The
player chooses this answer, so the bot's rule only matters for the rivals and the gate; it is
carried to Phase 1d with the other holy war claims.

**Merchant play** won 52.0% on Byzantium and 48.5% on Sicily, 18.4% pooled, and is the best single
style on 86% of Byzantium's seeds. The author's word of 2026-11-30 covers it (a road may best
others for a realm's situation unless it is game-breaking); strategic play is still best there
on 62% of seeds against merchant's 32%.

**Open, carried:** Sicily too easy (73.0%), Byzantium (64.5%) next; top three 15.3% against
about 10%; careful play's authority gap; the holy war's automatic answer on Castile; Jerusalem
at 3.5%, hardest as the author asked, but near unwinnable for the bot.

`gate:check` on 4287983: deterministic over 320 runs (round 8's, rerun on 161d7e2 after its chain
was cut short, was the same); every part and switch changes the end state, 52 of 52. The three troop switches ("recruit:
none", "war", "heavy") each change 13 of 40 seeds: the seeds with no war are untouched, as they
should be.

`sim/lords.js` (19 kingdoms × 20 seeds, 380 runs, strategic play as a founded lord inside the
kingdom): wins 37%, survives 56%, holds 1.16 provinces at the end, meets 0.38 aims of 3. From
90% (Cordoba under the Almoravids; Smolensk under Pereyaslavl) to 0% (Jaffa, Algiers,
Tripolitania). At 20 seeds a fief carries about ±10 points.

`sim/difficulty.js` (50 thrones × 40 seeds, 2,000 runs, a founded house): **7 of 50 never won**,
from 27 in round 7, now that a small house is measured against its own start (Valencia,
Sardinia, Edessa, Pomerania, Polotsk, the Cumans, Norway). England fell from 63% to 23% (±7 at
40 seeds), not yet traced. `src/data/difficulty.js` is rewritten from this run; the creation
screen reads it.

**A harder Sicily** (the author, 2026-11-30: the tutorial stays easy; a harder setting when Sicily
is chosen outside it). A level cuts the player's realm's income and levy by the same share
(`D.hard`). Strategic play on Sicily, 200 seeds an arm, 1,000 runs, paired by seed:

| Cut to income and levy | Win | Top three | Survive |
|---|---|---|---|
| none (Standard) | 71.0 ±3.2% | 44.0% | 89.0% |
| 15% (tried) | 43.5 ±3.5% | 16.5% | 82.5% |
| **25% (Hard)** | **31.5 ±3.3%** | 7.0% | 82.5% |
| **35% (Very hard)** | **19.0 ±2.8%** | 5.0% | 81.5% |
| 45% (tried) | 7.0 ±1.8% | 0.5% | 78.5% |

Hard lands on the author's target for good play (about 30% won, 10% top three); Very hard on
Castile's and Hungary's 20 to 23%. Survival barely moves (89 to 82%): a poorer Sicily still
lives, it stops growing enough to win. The setting changes 40 of 40 seeds at each level (`sim/check.js`
now tries it, with the setting itself taken out of the compared state). Standard is the game as
measured: the golden set and the gate are unchanged.

**Hard mode on every house** (the author, 2026-11-30: "Yea, I think a "hard" mode would be a good
feature"). The same two cuts on every house of 1100, measured by `sim/hard.js` (strategic play,
200 seeds a level, 3,600 runs; Sicily reproduced to the run):

| House | Standard | Hard (−25%) | Very hard (−35%) |
|---|---|---|---|
| Sicily | 71.0 ±3.2 | 31.5 ±3.3 | 19.0 ±2.8 |
| Byzantium | 67.0 ±3.3 | 44.0 ±3.5 | 27.5 ±3.2 |
| León and Castile | 25.5 ±3.1 | 8.5 ±2.0 | 2.5 ±1.1 |
| Rum | 19.5 ±2.8 | 8.5 ±2.0 | 7.5 ±1.9 |
| Hungary | 14.0 ±2.5 | 3.0 ±1.2 | 1.5 ±0.9 |
| Jerusalem | 4.5 ±1.5 | 4.0 ±1.4 | 2.0 ±1.0 |

On the two easy houses a level is a real step (Byzantium's Very hard lands on the author's 30%).
On the hard ones the same cut is a wall: Castile and Hungary's Hard is near hopeless.
Jerusalem hardly moves, because its runs are lost to the crusade's war, not to money. **Open:** a
cut sized to each house (Hard about half its standard wins, Very hard about a quarter), put to
the author. The aims page shows each house's measured number either way.

Founded thrones (`sim/difficulty.js`, 50 thrones × 3 levels × 40 seeds, 6,000 runs; the standard
rows unchanged to the run): mean win 24.6% standard, 17.4% Hard, 13.3% Very hard; never won 7, 9
and 10 of 50. The strong thrones step down as Byzantium does (Pereyaslavl 88, 78, 60); the weak
ones hit the floor, as the hard houses do.

## R8 Round 8: trade routes and the lord inside a kingdom (2026-11-30)

Full gate on 161d7e2: 200 seeds per arm, **138 arms, 27,600 runs** (5,685 s on four cores).
±1 SE, ~ inside 2 SE. What changed: trade routes, goods, ventures and charters
(`FRAME-trade`, built); a founded house may hold a fief inside a kingdom (`FRAME-newhouse` A);
the bot's pull toward its aims halved (D.objAim 3 to 1.5).

| | Round 8 | Round 7 |
|---|---|---|
| Strategic wins, top three | 33.3 ±1.4%, 14.5 ±1.0% | 33.8, 13.3 |
| Strategic ahead of careful, wide, blob (houses) | **4**, 6, 6 of 6 | 5, 6, 6 |
| Crusades, jihads a century | 3.01, 2.75 | 2.87, 2.89 |
| Strategic minus blob, with and without authority | +33.1, +29.2 | +33.6, +27.3 |
| Careful minus blob, with and without authority | +14.8, +21.6 | +16.5, +22.1 |
| Building, trade, war, marriage taken away | −7.3, **−11.1**, −2.3 ~, −8.2 | −8.8, −9.9, −1.8 ~, −10.2 |
| Objectives' cost to strategic play | −2.3 ±0.9 | −2.7 ±1.1 |

Strategic wins by house: Byzantium 69.5, Sicily 57.0, Castile 28.5, Hungary 19.0, Rum 18.5,
Jerusalem 7.0. Strategic is ahead of careful past the noise on four houses; on Jerusalem
(+3.5 ±2.1) and Hungary (+5.0 ±3.4) it leads inside it. The author's rule asks "most houses":
four of six holds it.

**Trade pays** (−11.1 ±1.0 taken away; Byzantium −37, Sicily −23). Merchant play, peaceful,
won 44.5% on Byzantium and 40.5% on Sicily, 16.2% pooled: sitting still loses unless the realm
goes heavily into trade, as the rule says. On Byzantium the merchant is the best single style
on 71% of seeds. The author on this, 2026-11-30: "Certain roads should best others for each
realms situation, but that doesn't mean others shouldn't be viable. Unless it's game breaking,
it's fine." Strategic play is still best there (66% of seeds against merchant's 30%); recorded,
not tuned.

**Open, carried:** Byzantium too easy (69.5%); top three 14.5% against about 10%; careful
play's authority gap still reversed (−6.8: careful minus blob is 14.8 with authority, 21.6
without; careful itself wins 14.9% with and 23.3% without, the cause not yet traced); Sicily's aims
cost it 11.0 ±2.3 points, the bot still chasing land its aims name; objectives met 0.75 of 3 a
run.

## R7 Round 7: the council and objectives (2026-11-30)

Full gate on 1de195f: 200 seeds per arm, **138 arms, 27,600 runs** (4,370 s on four cores:
the council makes a run about 60% slower). ±1 SE, ~ inside 2 SE.

| | Round 7 | Round 6 |
|---|---|---|
| Strategic wins, top three | **33.8 ±1.4%**, 13.3 ±1.0% | 31.1, 15.1 |
| Strategic ahead of careful, wide, blob (houses) | 5, 6, 6 of 6 | 4, 6, 6 |
| Crusades, jihads a century | **2.87, 2.89** | 1.89, 2.58 |
| Strategic minus blob, with and without authority | **+33.6, +27.3** | +31.1, +30.3 |
| Careful minus blob, with and without authority | +16.5, +22.1 | +16.5, +22.7 |
| Building, trade, war, marriage taken away | −8.8, −9.9, **−1.8 ~**, −10.2 | −0.4 ~, −10.7, +7.5, −6.7 |

Strategic wins by house: Byzantium 68.0, Sicily 51.0, Castile 26.5, Hungary 26.0, Rum 20.5,
Jerusalem 10.5.

**Closed:** war no longer costs good play (open since round 4: +8.9, +6.8, +8.0, +7.5);
authority does work again for strategic play (+6.3 between with and without); building pays.

**Objectives** (the new arm: strategic play with neither their reward nor steering toward
them): pooled, objectives cost strategic play **2.7 ±1.1** points; Sicily −13.5 ±2.9,
Byzantium −6.0 ±2.9, the other four within noise. Objectives met a run: strategic 0.74 of 3,
careful 0.69, blob 0.33. The bot values an aim's land and realms too highly as a war target
(D.objAim 3): the bot's judgement, halved in round 8.

**Open, carried:** Byzantium too easy (68.0%); careful play's authority gap still reversed
(−5.6); top three at 13.3% against about 10%.

`gate:check` on 1de195f: deterministic over 320 runs; every part changes the end state:
"council: none" 40 of 40 seeds, "objectives: ignored" 17 of 40. `sim/difficulty.js` (50 thrones
× 40 seeds, 2,000 runs): **27 of 50 still never won** by a founded house (round 5: 25):
objectives' 0.1 each does not lift a small realm over Legacy's floor of 6. Carried, with a
remedy to propose to the author: measure a small house against its own start, not the floor.

## R6 Round 6: battle orders (2026-11-29)

Two full gates, 200 seeds per arm, 132 arms, 26,400 runs each (about 2,550 s on four cores).

**e8dc895, battle orders as first built** (`FRAME-battle`): strategic play won 30.5 ±1.3%,
top three 13.9 ±1.0; ahead of careful on only **3 of 6** houses (the author's rule
slipped); authority's work within noise (strategic minus blob +30.4 with, +29.3 without);
war costs strategic play +8.0 ±1.4 when taken away; crusades 1.52, jihads 2.39 a century.
`sim/plans.js` had shown a forced siege beating the strategic bot's own plans: the bot, not
the rule. Good play now besieges unless more than twice as strong.

**94e3982, good play besieging, preaching a step stronger:**

| | Round 6 | Round 5 |
|---|---|---|
| Strategic wins, top three | 31.1 ±1.3%, 15.1 ±1.0% | 32.4, 16.2 |
| Strategic ahead of careful, wide, blob (houses) | **4**, 6, 6 of 6 | 5, 6, 6 |
| Crusades, jihads a century | 1.89, 2.58 | 2.03, 2.49 |
| Strategic minus blob, with and without authority | +31.1, +30.3 | +32.3, +27.3 |
| Careful minus blob, with and without authority | +16.5, +22.7 | +16.4, +21.7 |
| Building, war, trade, marriage taken away | −0.4 ~, +7.5, −10.7, −6.7 | −3.7, +6.8, −11.3, −8.0 |

`sim/plans.js` (strategic play, each plan forced, 40 seeds × 6 houses, 1,200 runs, before
the bot learnt to besiege): pitched 31.3%, hold 35.4%, raid 35.0%, siege 38.3% against
judged 35.4%; each plan best of the four on 14% to 37% of seeds.

**Open, carried, and one grown:** authority's work is now within noise for strategic play
and reversed for careful play. Authority is the core (SPEC); this is not tuned on purpose
without the author's word, but it is the first thing to read with a trace (CLAUDE.md:
"read a trace before changing a rule"). Building no longer pays past the noise.

## R5 Round 5, on the engine: the winter's matters and the player's cards (2026-11-29)

Measured on the engine (`npm run gate`), 200 seeds per arm, 132 arms, **26,400
runs** (2,402 s on four cores), ±1 SE, ~ inside 2 SE.

**What changed.** Every realm draws two or three matters each winter
(`src/engine/matters.js`, DESIGN §4), answered by policy for rivals and by the
player on the screen. The player's own decisions between winters are cards the
year stops for (`src/engine/cards.js`): a won peace's terms, a holy war's call,
a friend's call to arms. The bot answers the player's cards by the same policy.

**The first measurement broke three things** (same arms, before the fix):
crusades **13.81** a century and jihads 5.02 (target 2 to 5): every latin realm
that answered "preach" raised zeal. Strategic play ahead of careful on **2 of
6** houses (5 of 6 in round 4). Authority doing **no work**: strategic minus
blob +26.1 ±1.3 with authority, +27.8 ±1.3 without. Strategic play lost its
capital in 37% of runs.

**The fix:** only a prince with the authority to call a holy war (D.callAuth,
60) is asked whether to preach it; preaching adds 6 zeal, not 8.

**After the fix:**

| | Round 5 | Round 4 (engine) |
|---|---|---|
| Strategic wins, top three | 32.4 ±1.4%, 16.2 ±1.1% | 27.6 ±1.3%, 10.8 ±0.9% |
| Strategic ahead of careful, wide, blob (houses) | 5, 6, 6 of 6 | 5, 6, 6 of 6 |
| Crusades, jihads a century | **2.03, 2.49** | 0.82, 1.65 |
| Runs with 2 to 5 crusades | 35.3 ±1.4% | |
| Strategic minus blob, with and without authority | +32.3, +27.3 | +27.2, +18.7 |
| Careful minus blob, with and without authority | +16.4, +21.7 | |
| Building taken out of strategic play | **−3.7 ±1.4** (pays) | −1.0 ±1.2 ~ |
| War taken out of strategic play | +6.8 ±1.4 (war costs) | +8.9 ±1.2 |
| Trade, marriage taken out | −11.3 ±1.0, −8.0 ±1.4 | |
| Patronage taken out (latin houses) | −2.0 to +4.5, all ~ | Castile −10.5, Sicily −6.0 |

Strategic wins by house: Byzantium 75.5 ±3.0, Sicily 40.5 ±3.5, Hungary
29.0 ±3.2, Castile 24.5 ±3.0, Rum 17.5 ±2.7, Jerusalem 7.5 ±1.9. Jerusalem is
the hardest house and Rum hard, as the author asked.

**Closed:** holy war frequency (open since round 4); building pays inside good
play; patronage no longer costs good play.

**Open, carried:**
1. **Byzantium is too easy** (75.5%), and merchant play is its best single
   style on 93% of seeds. Sicily is no longer the easiest house.
2. **War still costs strategic play** (+6.8 when taken away), most on Sicily
   (+25) and Byzantium (+12). Battle orders (FRAME-battle) are the next system
   and the place to look.
3. **Authority's work is smaller** than in round 4 (+5.0 against +8.5 for
   strategic play), and for careful play it reverses (−5.3). Not tuned away:
   the author's word is needed before that gap moves on purpose.
4. **The answer to a call barely matters** now that calls are rare: every
   answer within noise on four houses; half pays on Sicily (51.0 against 40.5).
5. **Top three at 16.2%** against a target of about 10%.
6. **Half the thrones cannot be won by a founded house.** `sim/difficulty.js`
   (50 realms × 40 seeds, 2,000 runs, a founder of 5/5/5): 25 realms never won.
   The Empire 83%, the Almoravids 78%, Pereyaslavl 78%, France 75%, Byzantium
   70% lead; Aragon, Barcelona, Genoa, Pisa, Poland, Norway and Sweden are among
   the zeros. A small realm is measured against Legacy's floor of 6 and the top
   third of the ladder. The picker says so ("near hopeless"); the remedy belongs
   with objectives (`FRAME-objectives.md`), which reward a small house for its
   own aims.

**The matters, measured** (`sim/matters.js`, strategic play with each answer
forced, 40 seeds × 6 houses, 6,720 runs, paired by seed): every answer of every
kind is best on 20% to 54% of seeds; none is best on most. Nearly inert for the
player: debt (every answer within 0.003 Legacy: good play rarely runs short),
preaching a call (one realm moves zeal little), an order's patronage. Taxing the
religious estates wins 47.9% against 34.6% for the bot's judged answers: a choice
the bot undervalues, not a fault of the design. `gate:check`: deterministic over
320 runs; "matters: ignore" and "matters: spend" each change 40 of 40 seeds.

## R4.1 What changed since round 3

- **Influence in proportion** (the author: second place should not get "a cheap
  40%"). A realm's influence is its sources in a province × its trade network ×
  its ruler's trade skill × its relations with the province's ruler. Its share
  is its influence squared over the sum of the squares, and under a tenth of
  the leader's it gets nothing.
- **The holy war**, as the frame: zeal for latins and Sunnis, calls through
  Rome or by a frontier Sunni ruler, Byzantium's petition, four answers,
  Outremer, jihad binding the reluctant, and two military orders with patrons.
  Its "Status" section lists what changed from the frame and the run behind
  each change.

## R4.2 Verdict

200 seeds per arm: 132 arms, **26,400 runs** (1,949 s on four cores). ±1 SE;
`~` is inside the noise.

| Claim | Holds? | The number |
|---|---|---|
| Targets: strategic play wins about 30%, top three about 10% | **Yes** | 27.8 ±1.3% and 11.8 ±0.9% |
| The author's rule: strategic beats timid and aggressive play on most houses | **Yes** | Ahead of careful on 5 of 6 houses, wide 5 of 6, blob 6 of 6 |
| Sitting still loses unless the realm trades and treats heavily | **Yes** | Passive 0.4 ±0.2%, tall 2.8 ±0.5%; merchant 28.3 ±1.3% |
| Jerusalem hardest, Rum hard | **Yes** | Strategic wins Jerusalem 2.5% (survives 33.5%), Rum 13.0%, Hungary 15.0%, Castile 18.0%, Sicily 43.5%, Byzantium 75.0% |
| Over-reach cracks at succession | **Yes** | Over 1.25: 74.0 ±0.4% (10,847 successions); under 0.5: 0.1% (192,223) |
| Core: authority does work an army does not | **Yes** | Strategic over blob +27.7 ±1.3 with authority, +20.4 ±1.2 without |
| Most runs meet a crisis in their last third | **Yes** | Strategic 94.9 ±0.7%, careful 87.8 ±1.1% |
| The map moves while the player sits still | **Yes** | 37% of other provinces change hands; 29% of the realms of 1100 are gone |
| Holy wars recur, 2-5 of each a century | **No** | Crusades 0.86 a century (0.36 of them Byzantium's), jihads 1.69. Runs with 2-5 crusades: 20.5%; jihads 58.6% |
| The player is asked at least twice | **No** | About once a run for latin and Sunni houses; 2+ in 18-28% of runs |
| The answer is a real choice | **No** | The four answers forced on strategic play give the same win rates within a point or two on every house |
| Jerusalem is fought over (50-80% of runs) | **Yes, just** | Changes hands at least once in 48.2 ±1.4% |
| Jihad unifies Syria and Egypt | **No** | Fewer Muslim houses there by 1200 in 17.3 ±1.1% of runs |
| Patronage of an order is "really handy" (the author) | **No** | It costs strategic play 5.5 ±2.5 points in Castile and 10.0 ±3.1 in Sicily |
| Building pays inside good play | **No longer** | Taking it away: +0.2 ±1.2 `~` (it paid 7.2 in round 3) |
| No single style dominates a house | **No, one house** | Merchant is best on 94% of Byzantium's seeds |

`npm run gate:check`: deterministic (320 runs, twice each, byte-identical);
every run ends and moves its clock; every province held by a living realm. All
34 policy parts and 11 world switches change the end state on at least one
seed in ten. The four answers do change what happens (13 to 24 seeds in 40);
what they do not change is who wins. An option for always being a patron was
deleted: every playable latin house borders another faith, so it did nothing
the frontier rule did not.

## R4.3 What is carried into the engine, and why stop here

Every fault left is a tuning fault. The rules exist, the bots use them, and
the instruments measure them; the numbers are wrong.
- Holy wars too rare: latin zeal only climbs while Muslims hold Jerusalem.
- Answers inert: a contingent's absence and reward are too small to move a
  century.
- Patronage a cost: the gift and upkeep outweigh a 1,000-man chapter.
- Jihad unification rare.
- Building and war no longer paying inside good play.
- Byzantium and merchant play.

Two of these, the value of an answer and of patronage, depend on what the
player sees and feels when the call comes. A numbers model cannot settle that;
a playtest can. The engine will carry the same instruments (game-measure's
adapter, the same claims), so each fault is re-measured there with the real
rules.

**Recommendation:** stop the kill gate at round 4 and write `docs/DESIGN.md`.
Its first build phase ends with these claims passing in the engine:
- 2 to 5 crusades and 2 to 5 jihads a century on most seeds;
- each answer best on some seeds;
- patronage paying on the latin frontier;
- building paying inside good play.

---

# Round 3 (2026-11-28): the record

The tables below are from the model as it was in round 3, kept as the record.

### R3.1 What changed since round 2

The author on round 2: (1) the targets move to strategic play, and "building
tall is still useful, just not winning on its own. Wide and short is not viable
either"; (2) contested influence, "the highest gets 60%, the others share
what's left"; (3) Rum hard, "Jerusalem is very hard"; (4) go ahead; (5) crusade
and jihad get their own mechanic; (6) a careful player shrinking is accepted.

| Change | Why | Measured |
|---|---|---|
| **Contested influence**: the strongest swayer of a province takes 60% of its weight, the rest share 40% | The author (2) | With the raised bar, the merchant's Byzantium fell from 99.5% wins to 34.5% |
| **The bar**: a win needs Legacy 1.1 and the **top third** of the ladder (was the top half), with Legacy measured against 1100 holdings **or 6**, whichever is larger | Targets moved to strategic play; a two-province Jerusalem doubled its Legacy by taking one town | Strategic 36.4%; Jerusalem the hardest house |
| **Stronger rivals**: half play strategically (was 15%) | At every bar tried, strategic play reached the top three in about 20% of runs, because most rivals played badly. Raising the bar cannot fix a ladder of weak rivals | Top three 17.7% (was 35%) |
| **Building at 6 gold a level** (was 15) | With strategic play, removing building *raised* wins by 2.4 ±1.1: a level paid back in 20 to 40 years. At 8 it made no difference, and at 5 it paid 13 points | Taking building away now costs strategic play 7.2 ±1.4 points |
| **Rum holds the central plateau** (Aksaray and Amorium added) and **the Turks raise twice the riders** | A chronicle showed Rum on two provinces: one lost battle and a child heir left it one province for ninety years | Strategic Rum 19.5% (was 3% at the new bar) |
| **Fewer pilgrims** to a latin Jerusalem (1,000 a summer, 5,000 at most) | The author (3); the military orders of the holy-war frame replace them | Strategic Jerusalem 10.5%, survives 34% |
| **The core test adds strategic play** without authority | With cheap building, the careful bot's habit of buying authority turned careful-minus-blob upside down: careful gained more from authority being switched off than blob did. The test measured the bot, not authority | See R3.2 |

### R3.2 Verdict

200 seeds per arm, every arm on the same seeds: 102 arms, **20,400 runs** (978 s
on four cores). Rates are % ±1 SE; `~` marks a gap inside twice its error.

| # | Claim | Holds? | The number |
|---|---|---|---|
| Author | Strategic play beats both timid and aggressive play on most houses | **Yes, on all six** | Ahead of careful, wide and blob on 6 of 6 houses, every gap past the noise. Pooled: strategic 36.4 ±1.4, careful 7.6 ±0.8, wide 14.3 ±1.0, blob 0.1 ±0.1 |
| Author | Sitting still loses unless the realm goes heavily into trade and diplomacy | **Yes** | Passive 0.3 ±0.2, tall 3.8 ±0.5. Merchant 20.8 ±1.2 |
| Author | Building pays inside good play, but does not win alone | **Yes** | Taking building away from strategic play costs 7.2 ±1.4 points (Castile 19, Hungary 19). Tall alone wins 3.8% |
| Author | Wide with no depth is not viable | **Yes** | Wide with no building: 1.8 ±0.4%. Wide with building: 14.3 ±1.0% |
| Author | Jerusalem the hardest house; Rum hard | **Yes** | Strategic wins: Jerusalem 10.5, Rum 19.5, Hungary 24.0, Castile 36.0, Byzantium 60.0, Sicily 68.5 |
| Targets | Strategic play wins about 30% and reaches the top three about 10% | **Close, a little easy** | 36.4 ±1.4% and 17.7 ±1.1% (fault R3-1) |
| 1 | No single style dominates a house | **Pooled, yes; one house, no** | Single styles pooled: merchant 33%, dynastic 28%, wide 26%, careful 7%, tall 7%. Merchant is best on 86% of Byzantium's seeds (fault R3-2) |
| 2 | Over-reaching realms crack at succession | **Yes** | Load over 1.25 times the heir's authority: land or a vassal lost 72.4 ±0.4% (11,419 successions). Under half: 0.1% (171,053) |
| Core | Authority does work a big army does not | **Yes, more weakly** | Strategic over blob: +36.3 ±1.4 with authority, +28.8 ±1.4 without. Blob wins 0.1% with it, 5.7% without; 26% of blob runs end deposed. Strategic play survives 67.6% with authority, 50.3% without: the brake on rivals is half of what it does |
| 3 | Most runs face a crisis in their last third | **Yes** | Strategic 96.7 ±0.6%, careful 92.7 ±0.9%, merchant 68.3 ±1.5%, tall 65.5 ±1.6% |
| 4 | The map changes when the player sits still | **Yes** | 42% of the other provinces change hands; 39% of the realms of 1100 are gone; in a run, 19 realms are conquered and 4 folded into overlords; 8 new realms stand at the end |

**The parts of good play.** Strategic play with one part taken away, pooled:
building costs 7.2 ±1.4 points, trade 10.4 ±0.9, war 4.2 ±1.4 and marriage
4.3 ±1.1. Every part pays somewhere. Trade pays most on the trading houses
(Byzantium 33, Sicily 19); building and war on the land-bound ones (Castile,
Hungary).

`npm run gate:check`: deterministic (320 runs, twice each, byte-identical);
every run ends and moves its clock; every province held by a living realm. All
29 policy parts and 11 world switches change the end state on at least one
seed in ten.

### R3.3 By house

Win % and top-three %, 200 runs each:

| House | careful | strategic | tall | merchant | wide | dynastic | blob | passive |
|---|---|---|---|---|---|---|---|---|
| Byzantium | 13.0 | 60.0 / 14.0 | 0.5 | 34.5 | 0.0 | 20.0 | 0.0 | 0.0 |
| Castile | 3.0 | 36.0 / 22.5 | 0.0 | 6.0 | 25.0 | 19.0 | 0.5 | 0.0 |
| Sicily | 19.5 | 68.5 / 40.5 | 10.5 | 65.5 | 31.5 | 56.0 | 0.0 | 0.0 |
| Rum | 6.5 | 19.5 / 10.5 | 6.5 | 7.0 | 10.5 | 13.0 | 0.0 | 2.0 |
| Jerusalem | 2.5 | 10.5 / 6.0 | 4.0 | 9.5 | 2.0 | 4.0 | 0.0 | 0.0 |
| Hungary | 1.0 | 24.0 / 12.5 | 1.0 | 2.0 | 17.0 | 6.5 | 0.0 | 0.0 |
| Pooled | 7.6 | 36.4 / 17.7 | 3.8 | 20.8 | 14.3 | 19.8 | 0.1 | 0.3 |

Best Legacy on the same seed, single styles only: Byzantium merchant 86%;
Castile wide 56%, dynastic 32%; Sicily merchant 40%, dynastic 31%; Rum dynastic
35%, merchant 24%; Jerusalem merchant 28%, dynastic 27%; Hungary wide 43%,
dynastic 31%.

### R3.4 Faults open, for the author

**R3-1. A little easy for strategic play** (36% and 18% against 30% and 10%).
With 60% of rivals strategic, it measured 33% and 14% on 60 seeds a house, but
strategic was then clearly ahead of wide on only two houses at that sample.
*Recommendation:* leave it until the holy war is built. Crusade and jihad will
move every number, and the bar is best set once, after them.

**R3-2. Merchant is the only good single style for Byzantium** (best on 86% of
its seeds). It wins 34.5%, against strategic's 60%, so it is not a solved
start. But the other single styles fail there: wide 0%, careful 13%, dynastic
20%. *Recommendation:* let the holy war decide it. Byzantium in this century
lived by calling in and steering the crusades, which the frame gives it a way
to do.

**R3-3. Sicily is easy** (strategic 68.5%, merchant 65.5%). It is the easy start;
whether it is too easy is the author's call.

**Carried:** the careful bot buys authority whenever it is under 70, so the
careful-minus-blob line in the core table now measures that habit more than
authority. The strategic line is the one to read.

### R3.5 What the author is asked

1. Approve, change or reject `docs/FRAME-holywar.md` (crusade and jihad).
2. R3-1 and R3-2: leave them to the holy-war round (recommended)?
3. R3-3: is Sicily too easy?

---

# Round 2 (2026-11-28): the record

The tables below are from the model as it was in round 2. They are kept as the
record of what was found, not as the current numbers.

### R2.1 What changed since round 1

**The map**, from the fact check (`docs/HISTORY.md`): Valencia is the Christian
lordship of El Cid's widow (not Almoravid), Homs is its own emirate, Slavonia is
Hungarian, Sardinia is its own judicates, Campania is Norman Capua, Provence is
its own county, and the Hammadid capital is Béjaïa. Byzantium's household (six
children, the empress 34), Baldwin I's age and Roger II's age are corrected.
The map now has 63 realms.

**Round 1's faults, as the author decided** ("Go with your recommendations"):
- **A, one strategy per house.** Two counters. *Infamy:* each province annexed
  adds one, a realm bound adds a half, and it fades 4% a turn. When a realm
  attacks, each of its neighbours may stand with the victim, with a chance of
  8% per point of infamy, up to half. *Vassals plot:* when one breaks free, each
  other vassal under loyalty 45 may go with it, and a vassal answers a call to
  war with a chance equal to its loyalty.
- **B, dynastic's lead.** A bound realm counts 1/3 in Legacy, not 1/2.
- **C, the spread between houses.** Shown at the start (a design matter for
  Stage 3); Byzantium's careful play is now under 70% (below).

**The author's new rule** ("careful and aggressive both should lose more than
strategic play... Sitting [idle] the whole game is not a winning strategy unless
you are going heavy into trade and diplomacy"):
- **Legacy paints the map.** Each province weighs its 1100 wealth, so wealth
  built at home raises income and levies but not Legacy.
- **A win needs growth:** Legacy 1.1 or more, as well as the top half of the
  ladder.
- **Trading posts abroad** (60 gold, at a hub of a realm at peace with you,
  within four provinces of your land) pay income and sway the hub and the land
  around it. A war with the host closes the post. A home hub sways its
  neighbours only while the realm keeps a post abroad.
- **Two new bots, also drawn by rivals.** *Strategic* plays every style when it
  pays: it expands while authority has room, stops before a succession, keeps
  out of coalitions, annexes what it can carry and binds the rest, and trades
  in peace. *Merchant* never starts a war, and puts its gold into posts and its
  diplomacy into marriages. Rivals now draw wide 25%, dynastic 20%, tall 15%,
  careful 15%, strategic 15% and merchant 10%.

**Found and fixed during the round:**

| Found | Fix |
|---|---|
| Strategic Castile fought Zaragoza every six years, won, and annexed one province in a century: a walled city took 8 summers to fall to 7,000 men, and wars end after 5 | Sieges back to their round 1 speed (0.5); the brakes added since (one province a peace, four years' rest, harder capitals) now hold wars down |
| Buying authority with gold was a trap. Turning it off took strategic Castile from 20% to 67% wins (30 runs each). Even at 30 gold for 5 authority, turning it off took Rum from 3% to 33%, because the bot bought whenever authority was under 40, whatever its load | 30 gold for 5 authority (was 20 for 2). The strategic bot buys only when load presses on authority |
| Sicily won 77% of runs doing nothing: its home trade hub swayed its neighbours for free | A home hub sways only while the realm trades abroad |
| The check found the rule against attacking a married house changed nothing for the wide bot (2 of 40 seeds) or the dynastic bot (1 of 40): both marry houses too strong to attack | It is tried against the blob bot, which marries its nearest neighbours: switching the rule on changes 21 of 40 seeds. It matters to a ruler who marries next door |

### R2.2 Verdict

200 seeds per arm, every arm on the same seeds: 66 arms, **13,200 runs** (566 s
on four cores). Rates are % ±1 SE; `~` marks a gap inside twice its error.

| # | Claim | Holds? | The number |
|---|---|---|---|
| Author | Strategic play beats both timid and aggressive play on most houses | **Yes, on all six** | Strategic minus careful: +40.8 ±1.5 points pooled, +22 to +56 by house. Minus wide: +16.5 to +94.5 by house. Minus blob: +27 to +94.5 by house. Every gap is real |
| Author | Sitting still loses unless the realm goes heavily into trade and diplomacy | **Yes** | Passive wins 1.8 ±0.4%, tall 4.8 ±0.6%. The merchant wins 44.0 ±1.4% |
| 1 | No single style dominates | **Pooled, yes. Within a house, no** | Best Legacy on the same seed, single styles only: merchant 49%, dynastic 28%, wide 14%, careful 4%, tall 4%. But merchant is best on 100% of Byzantium's seeds and 97% of Sicily's (fault R2-2) |
| 2 | Over-reaching realms crack at succession | **Yes** | Load over 1.25 times the heir's authority: land or a vassal lost 71.6 ±0.5% of the time (9,537 successions). Under half: 0.1% (189,642) |
| Core | Authority does work a big army does not | **Yes** | Careful over blob: +16.0 ±1.1 points with authority, +4.8 ±1.2 without it. Blob wins 1.7% with authority, 22.7% without |
| 3 | Most runs face a crisis in their last third | **Yes** | Careful 88.0 ±1.1%, strategic 94.3 ±0.7%, merchant 63.0 ±1.5%, tall 59.4 ±1.6% |
| 4 | The map changes when the player sits still | **Yes** | 38% of the other provinces change hands, 32% of the realms of 1100 are gone, 9 new realms stand |
| C | Byzantium under 70% for careful play | **Yes** | 43.5 ±3.5%. But strategic play wins 94.5% and merchant play 99.5% there (fault R2-2) |
| Targets | Careful play wins about 30% and reaches the top three about 10% | **No longer meaningful as set** | Careful: 17.7 ±1.1% and 0.7 ±0.2%. Strategic: 58.4 ±1.4% and 35.4 ±1.4% (fault R2-1) |

`npm run gate:check`: deterministic (320 runs, twice each, byte-identical);
every run ends and moves its clock; every number finite; every province held by
a living realm. All 29 policy parts and 10 world switches change the end state
on at least one seed in ten.

### R2.3 By house

Win %, 200 runs each (±0.5 to 3.5):

| House | careful | strategic | tall | merchant | wide | dynastic | blob | passive |
|---|---|---|---|---|---|---|---|---|
| Byzantium | 43.5 | 94.5 | 1.0 | 99.5 | 0.0 | 44.5 | 0.0 | 0.5 |
| Castile | 9.0 | 51.5 | 3.5 | 24.0 | 25.5 | 43.0 | 3.0 | 0.0 |
| Sicily | 30.0 | 86.0 | 6.0 | 93.0 | 37.5 | 81.0 | 0.0 | 0.0 |
| Rum | 4.0 | 27.5 | 4.5 | 7.0 | 6.5 | 24.0 | 0.5 | 2.0 |
| Jerusalem | 12.0 | 34.0 | 12.0 | 21.0 | 17.5 | 33.5 | 4.0 | 8.0 |
| Hungary | 7.5 | 57.0 | 2.0 | 19.5 | 17.5 | 22.5 | 2.5 | 0.5 |
| Pooled | 17.7 | 58.4 | 4.8 | 44.0 | 17.4 | 41.4 | 1.7 | 1.8 |

Best Legacy on the same seed, the single styles only (careful, tall, merchant,
wide, dynastic): Byzantium merchant 100%; Castile dynastic 48%, merchant 23%,
wide 22%; Sicily merchant 97%; Rum dynastic 44%, merchant 30%; Jerusalem
dynastic 45%, merchant 23%; Hungary wide 38%, dynastic 28%, merchant 22%.

A strategic run, pooled: 8.7 wars declared, 6.8 won, 3.0 lost; 2.4 provinces
annexed; 3.2 realms bound; 2.9 posts; 1.7 coalitions faced; 4.8 revolts; 17.0%
of its successions crack. It lives near its limit, and it pays for it.

### R2.4 Faults open, for the author

**R2-1. The targets need a new anchor.** The targets (30% win, 10% top three)
were set for careful play. Under the author's rule, careful play is now meant to
lose more, and it wins 17.7%. Strategic play, the play the rule rewards, wins
58.4% and reaches the top three 35.4%.
- *Options:* keep the targets on careful play and make the whole game easier;
  or move them to strategic play and make winning harder.
- *Recommendation:* move them to strategic play, and raise the bar until it
  wins about 30% and reaches the top three about 10%. For example, a growth
  floor of 1.25 and a win only in the top third of the ladder. Measure both.

**R2-2. Trade solves the houses that sit on trade.** The merchant wins 99.5% as
Byzantium and 93% as Sicily, and is the best single style on all but a few of
their seeds. They sit among the richest hubs, and a post sways every province
around a hub, however many others trade there.
- *Recommendation:* contested influence. A province swayed by several realms
  counts only for the one with the most trade there, so posts compete.

**R2-3. Rum is hard for every play.** Best: strategic, 27.5%. Careful wins 4%.
Rum is squeezed between Byzantium, the Danishmends and the Syrian emirates.
Whether that is the right hardest start, or Jerusalem should be (34% for
strategic play), is the author's call.

**Carried from round 1:** crusades still barely happen (careful joins 0.16 a
run, strategic 0.40), and need their own frame. A careful player still shrinks
(4.67 provinces to 3.15 on average).

### R2.5 What the author is asked

1. R2-1: which play the targets describe (recommendation: strategic, with the
   bar raised).
2. R2-2: contested influence, or another fix for trade on the hub-rich houses.
3. R2-3: whether Rum should stay the hardest house.
4. Whether these are decided in a round 3 before the Stage 3 design proposal,
   or carried into it. Recommendation: one short round 3 on R2-1 and R2-2,
   since both change who wins.

---

# Round 1 (2026-11-28): the record

The tables below are from the model as it was in round 1, on the uncorrected
map. They are kept as the record of what was found, not as the current numbers.

**Round 1, as it stood (2026-11-28):** Stage 2 of the game-building workflow,
round 1. The numbers model of the first era has been built and run. No screen is
drawn and no engine is scaffolded. Next: the author reads this page and decides
the open faults (section 4); then the Stage 3 design proposal, `docs/DESIGN.md`.

### 1. What the model is

`prototypes/killgate/`: every realm on a map of 1100 (120 provinces, 58 realms,
from Iberia to Persia and Scandinavia to Egypt), run for a hundred years in
half-year turns by the same rules. Numbers only: no names shown, no screens.

- **Authority** (0-100) belongs to the ruler. Stewardship, holy places, low
  taxes and gold given away raise it; wars, levies, high taxes and annexations
  spend it. It settles at a level that depends on the ruler.
- **Load** is everything the authority has to carry: each province costs more
  the farther it is from the capital, if its faith or tongue differs, and for
  twenty years after it was taken. A bound realm's land weighs a third as much.
  The total is multiplied by 1 + (provinces held) / 20.
- **Loyalty** of each province and each bound realm drifts toward a level set by
  authority minus load. Below 25 it revolts; an army at hand can put a revolt
  down.
- **Succession.** Rulers, spouses and children are born, marry and die. The heir
  inherits 40% of the old ruler's authority plus their own standing. Every
  province and vassal then loses loyalty: 12 points, plus more the further load
  exceeds 70% of the new authority. Then revolts are rolled. A line with no
  child and no kin ends: for the player that is a loss; for a rival, a house it
  married into may inherit.
- **War.** One engagement a summer per war. The stronger side advances on a
  province; armies thin with distance from their capital; walls slow sieges; a
  capital is harder. A peace gives the winner one province (two after a
  crushing war), or binds the loser as a vassal. Both sides then rest four years.
- **Money.** Income from wealth and trade hubs; upkeep for men; gold buys
  wealth, walls, mercenaries in wartime, and authority.
- **Marriage, vassals, unions, crusades, armed pilgrims to a latin Jerusalem.**

Every rival draws a temperament from the seed (wide 30%, tall 25%, dynastic
20%, careful 25%) and runs it through the same policy builder as the player.

**The player's arms.** Six bots, each one a policy:

| Bot | What it does |
|---|---|
| careful | Goes to war only at 1.6 times the enemy's strength, with authority 35 and up, room to carry the gain, and an adult heir or a ruler under 45. Stops wars and lowers taxes before load reaches authority. Lets go of the worst-held provinces as vassals. Annexes land of its own faith, binds a beaten realm of another faith |
| tall | Never starts a war. Builds wealth every winter it can, walls on a threatened border |
| wide | Goes to war at 1.5 times the enemy's strength and annexes |
| dynastic | Wars like wide, but binds the loser; marries into houses likely to end; asks small tied houses to bend the knee |
| blob | Goes to war whenever it is stronger, annexes, taxes high, ignores load |
| passive | Does nothing |

**Win.** The house survives to 1200 with a Legacy in the top half of the ladder.
Legacy is the century's holdings weighted by wealth (held 1, bound 1/2, swayed
1/4), over the house's holdings in 1100, so 1.0 means it held still. The
ladder is every other house that started with 4 or more of value, scored by the
same function. "Top 3" means the top three rungs.

### 2. Verdict

200 seeds per arm, every arm on the same seeds: 54 arms, **10,800 runs**. Rates
are % ±1 SE; a paired gap marked `~` is inside twice its error and is not a
result. `npm run gate` reproduces every number below (433 s on four cores).

| # | Claim (SPEC) | Holds? | The number |
|---|---|---|---|
| 1 | Tall, wide and dynastic each win on some seeds, and none dominates | **Pooled, yes. Within a house, no** | Best Legacy on the same seed, pooled: wide 39%, dynastic 35%, tall 18%, careful 8%. But five of six houses have one strategy that is best on most seeds (fault A) |
| 2 | Over-reaching realms crack at succession at a measured rate | **Yes, strongly** | Successions where load exceeds the heir's authority by a quarter lose land or a vassal 72.3 ±0.5% of the time (9,492 successions); under half, 0.1% (201,648) |
| 2b | Careful play is not starved | **Yes** | Careful wins 30.1 ±1.3% (target about 30) |
| 3 | Most runs still face a crisis in their last third | **Yes** | 80.5 ±1.2% of careful runs alive in 1166 meet one after; tall 57.8 ±1.5% |
| 4 | The map changes when the player sits still | **Yes** | With the player passive, 34% of the other provinces change hands (p10 20%, p90 45%); 22% of the realms of 1100 are gone; 10 new realms stand at the end |
| Core | Authority does work a big army does not | **Yes** | Careful over blob: +26.8 ±1.4 points of wins with authority, +15.1 ±1.3 without it. Wide over careful: +11.3 ±1.7 with, +0.3 ±0.9 `~` without |

Targets (the recommender's proposal, not yet the author's): careful wins 30.1
±1.3% (target 30); careful reaches the top three 6.8 ±0.7% (target 10).

### The core: authority switched off

The no-authority arms fix every ruler's authority at the top and carry no load,
so nothing over-reaches and every succession shakes every realm alike. The
rivals lose the brake too.

| Pooled, 1,200 runs each | Survive | Win | Top 3 | Capital lost |
|---|---|---|---|---|
| careful | 78.1 ±1.2 | 30.1 ±1.3 | 6.8 ±0.7 | 15% |
| careful, no authority | 49.5 ±1.4 | 32.8 ±1.4 | 14.2 ±1.0 | 45% |
| wide | 74.8 ±1.3 | 41.4 ±1.4 | 9.2 ±0.8 | 19% |
| wide, no authority | 49.6 ±1.4 | 33.0 ±1.4 | 12.4 ±1.0 | 45% |
| blob | 52.6 ±1.4 | 3.3 ±0.5 | 0.0 ±0.1 | 16% (27% deposed) |
| blob, no authority | 53.9 ±1.4 | 17.7 ±1.1 | 0.2 ±0.1 | 41% |

Two things authority does that an army does not:

- **It punishes grabbing.** The blob's wins rise from 3.3% to 17.7% without it,
  and 27% of blob runs end with the ruler deposed, an ending that only
  authority can cause.
- **It calms the world.** Without it, the rivals blob too, and capitals fall
  three times as often (careful: 15% against 45%). Half the player's survival
  comes from the rivals being braked by the same rule.

### Claim 2: the crack at succession

Every rival succession in the careful arms, by load over the new ruler's
authority:

| Load / authority | Successions | Lost land or a vassal | Provinces and vassals lost each |
|---|---|---|---|
| under 0.5 | 201,648 | 0.1 ±0.0% | 0.00 |
| 0.5 to 0.75 | 10,625 | 1.4 ±0.1% | 0.01 |
| 0.75 to 1 | 6,433 | 4.9 ±0.3% | 0.05 |
| 1 to 1.25 | 4,925 | 22.9 ±0.6% | 0.31 |
| over 1.25 | 9,492 | 72.3 ±0.5% | 2.97 |

The player's own successions (about 3.6 a run): tall cracks 1.3 ±0.2% of
them, careful 11.6 ±0.5%, wide 10.0 ±0.5%, dynastic 17.0 ±0.6%. A read of one
careful Byzantine run (`npm run trace -- byz careful 7919`): it grew to 14
provinces, with load near authority by 1120 (86 against 91). Then two rulers
died a year apart, in 1149 and 1150. Nine vassals broke free. Of its twelve
provinces, the bot released two, and eight went over to neighbours or rose on
their own. Authority stood at 5 in 1150. The house survived to 1200 on two
provinces.

### Claim 1: by house

Win %, 200 runs each (±1.5 to 3.5):

| House | careful | tall | wide | dynastic | blob | passive | Best Legacy on the same seed |
|---|---|---|---|---|---|---|---|
| Byzantium | 95.0 | 97.0 | 39.5 | 87.5 | 0.0 | 9.0 | tall 61%, careful 26% |
| Castile | 5.0 | 13.0 | 45.5 | 41.0 | 5.0 | 2.0 | wide 59%, dynastic 39% |
| Sicily | 53.5 | 81.5 | 79.5 | 67.0 | 7.5 | 36.5 | wide 71% |
| Rum | 6.5 | 6.5 | 25.0 | 28.0 | 0.0 | 1.5 | dynastic 46%, wide 35% |
| Jerusalem | 16.5 | 16.5 | 22.0 | 41.5 | 4.5 | 8.5 | dynastic 63% |
| Hungary | 4.0 | 4.0 | 37.0 | 30.5 | 3.0 | 0.5 | wide 57%, dynastic 40% |
| Pooled | 30.1 | 36.4 | 41.4 | 49.3 | 3.3 | 9.7 | wide 39%, dynastic 35%, tall 18%, careful 8% |

Paired win gaps, pooled: tall minus careful +6.3 ±1.1; wide minus careful
+11.3 ±1.7; dynastic minus careful +19.2 ±1.4.

### Where a careful run's time goes (pooled, a run)

4.69 wars declared, 3.73 won, 2.49 lost; 0.84 provinces annexed; 1.99 realms
bound; 1.14 revolts; 8.11 wealth built; 0.56 walls; 0.06 crusades joined.
Provinces: 4.50 in 1100, 4.80 at most, 2.90 at the end.

### 3. What changed during the round

Each of these was found by a run, a trace or the check, and fixed before the
numbers above.

| Found | Fix |
|---|---|
| Wars were too decisive: Castile lost its capital within about 20 years under every policy, passive included, and half the realms of 1100 were gone by 1200 | Slower sieges; a peace gives one province (two after a crushing war); four years' rest after a war; stronger capital walls and a last stand; armies thin with distance from home |
| A small realm next to a big one had nothing to spend on its own defence | Walls on a threatened border; mercenaries bought with gold while at war |
| Binding a beaten enemy was free, and "dynastic" won almost everywhere (44% against careful's 32%) | Only a realm of four provinces or fewer, at half the winner's strength or less, can be bound. Bound loyalty starts lower and wants freedom. Folding a vassal into the crown takes 30 years at loyalty 80 |
| A marriage swayed the tied house's whole realm, so a small house married to a big one scored a Legacy of 18 | A marriage sways only the tied house's land on your border |
| Byzantium carried three times its land and won every careful run | The size brake: load times 1 + provinces / 20 |
| Jerusalem survived 8% of runs whatever it did | Armed pilgrims every summer; a call for help can bring two latin realms to its defence |
| The check found land held by a dead realm: a house had inherited the realm it was a vassal of, and was then bound to itself | One function changes allegiance and refuses a loop; the check asserts every province has a living holder |
| The check found the careful bot's "mixed" terms were plain annexation | Mixed binds a beaten realm of another faith |

`npm run gate:check`: deterministic (240 runs, twice each, byte-identical);
every run ends and moves its clock; every number finite; every province held by
a living realm. Every one of 22 policy parts and 7 world switches changes the
end state on at least one seed in ten. Three are tried where they belong:
integration against the dynastic bot, attacking a married house against the
wide bot, and crusades on the latin houses.

### 4. Faults open, for the author

**A. Within a house, one strategy is usually best.** Five of six houses have a
strategy that is best on most seeds: tall for Byzantium (61%), wide for Sicily
(71%), Castile (59%) and Hungary (57%), dynastic for Jerusalem (63%). Pooled,
nothing dominates; per house, the start nearly tells you how to play.
- *Options:* accept it as each house's character; or add counters so the lean
  is a lean, not a lock. For example, rivals league against a realm that has
  grown fast (wide's counter), or vassals plot together (dynastic's counter).
- *Recommendation:* add the two counters and aim for no strategy best on more
  than half the seeds of any house. Measure before and after.

**B. Dynastic leads.** It wins 49.3% pooled against wide's 41.4% and careful's
30.1%. Its edge is bound realms: they count half in Legacy, weigh a third on
load, and march with their overlord.
- *Options:* lower the Legacy weight of a bound realm (1/2 to 1/3); let an
  unhappy vassal refuse a call to war; both.
- *Recommendation:* both. Re-measure fault A with them.

**C. The houses differ more than a difficulty setting should.** For a careful
player, Byzantium wins 95% of runs; Hungary, Castile and Rum win 4 to 6.5%.
- *Options:* show the difficulty openly at the start, as Colony of Adalia does
  with its landing sites; or score each house against houses of its own size;
  or make Byzantium harder (stronger Turks and Normans).
- *Recommendation:* show the difficulty, and bring Byzantium under about 70%
  for careful play so that it is the easy start, not a solved one.

**D. A careful player shrinks.** Careful runs end with 2.90 provinces on
average, from 4.50, and lose 2.49 wars a run, nearly all of them defensive. The
world is still hard on a realm that does not grow. Whether that is right is a
matter of feel: the author's call.

**E. Crusades barely happen.** The player joins 0.06 a run. A crusade is called
only when Jerusalem is not latin, and the model's crusader states hold more
often than history's. If crusades are a pillar of this era, they need their own
frame (who calls them, what joining costs and gives), not a tuning pass.

**F. What the model does not test.** Battles are one resolver with no orders
and no unit types. Trade is hub income and nothing else. There are no
innovations, council, laws, events, era goals or map painting on a screen.
Each needs its own frame and measurement. The kill gate tested the core loop
only.

### 5. What the author is asked

1. Read faults A to E and pick a direction for each (the recommendations stand
   if not).
2. Confirm or change the win targets: careful play wins about 30% and reaches
   the top three about 10%.
3. Whether the 1100 map (who held what, `prototypes/killgate/data.js`) should be
   checked before the design proposal, or alongside it.
