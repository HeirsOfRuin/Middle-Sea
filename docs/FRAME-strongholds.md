# Frame: strongholds, garrisons and the size of armies (approved and built 2026-12-29)

The author, 2026-12-29: "how likely is it to... make army sizes more realistic", then: "garrisons
in keeps should be a thing, so opponents have to besiege it and take it before it takes surrounding
territories, also ensure the besieged army is treated as stronger due to the wall size and keep".

## The problem with what exists

Measured 2026-12-29 on `ee10a6c`, good play (strategic), the player's own wars only.

| What | 1100 | 1347 | Runs |
|---|---|---|---|
| Towns that fell in their first half-year of siege | 130 of 174 (75%) | 272 of 318 (86%) | 9 an era |
| Largest levies at the start, thousands | 24.8, 24.5, 19.4 | 31.2, 18.0, 15.2 | the tables |
| A side in a battle, first third: median, one in ten above | 7.6, 21.7 | 9.4, 23.8 | 20 an era |
| A side in a battle, last third: median, one in ten above, largest | 13.7, 68.5, 386.5 | 22.2, 66.5, 271.4 | 20 an era |

- **No one is inside the walls.** A siege is the besieger's men divided by walls and wealth
  (`armies.js siege`). There is no garrison and a siege costs the besieger no men of its own.
- **Walls do nothing in a battle.** `armies.js odds` gives an army on its own land 1.15, a capital
  1.5 and a small realm 1.3. Four walls and none are the same.
- **Any town can be taken in any order.** A keep (a building, 45 gold) slows only its own siege.
- **Armies start at a believable size and then run away.** The levy grows in a straight line with
  land and wealth, so an empire late in the century fields several times what any did (from memory,
  unchecked: field armies of 5 to 15 thousand were usual, and 20 to 40 thousand the largest).

## The design rule

**Taking land means taking its castle, and a castle multiplies the men inside it.** One rule for
the player and every rival, and the screen shows the working.

## Options

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| A. Garrisons only | Every walled town has men in it; walls multiply them | Small | Not enough: the author asked for the keep to shield the land round it |
| **B. Strongholds shield their neighbours** | A, and a capital or a built keep must fall before the realm's provinces next to it can be held | Siege and battle rules, the bots' choice of target, the war page and the map; both eras refitted | **Recommended** |
| C. Every walled province shields its neighbours | B for all walls | As B | No: walls rise all century (by the end most provinces stand at 2 or 3), so the map would lock |
| **D. Levies grow slower than land** | Up to 20 thousand as now; past it, 20 x (levy / 20)^0.6. So 40 becomes 30, 100 becomes 53, 239 becomes 88 | One line in `realm.js`, both eras refitted | **Recommended with B**, so the refit is paid for once |
| E. Cut every army by one share | All numbers smaller | One line | No: the start is already right and only the end is wrong |

## How B and D work (numbers tuned, not sourced)

- **Garrison.** 200 men for each level of walls, 500 more in a keep, 500 more in a capital. They
  come with the walls, not out of the levy, and refill over two years when not besieged.
- **Behind the walls** the garrison and any army that stays in fight at 1 + 0.25 a level of walls,
  + 0.75 with a keep. Walls 3 and a keep: 2.5 times. This takes the place of the capital's 1.5.
- **The besieger chooses.** *Starve it*: it falls when its stores run out, one half-year for an open
  town, two to four for a stronghold; the camp loses men each half-year, more in winter. *Storm it*:
  a battle now, against the multiplied garrison.
- **The besieged chooses.** Stay inside, or come out and fight in the open without the walls.
- **Relief.** A friendly army that arrives fights the camp, and the garrison sallies with it.
- **The shield.** While a stronghold stands, its realm's provinces next to it can be raided, not held.
- **What a tap shows:** "1,600 inside, fight as 4,000: walls 3, keep. Stores to summer 1352."
- **Men are shown in full** ("7,600 men"), not in thousands.

## Worked example

England lands 8,000 men in Normandy. Rouen has walls 3 and a keep: 600 + 500 = 1,100 inside, who
fight as 2,750. Caen next to it can be burned but not held. Storming Rouen is near 3 to 1 and would
cost England about a tenth of its men. Starving it takes a year and France's 12,000 can reach it by
then; if they come, they fight the camp with the garrison at its back.

## Added with the approval

The author, 2026-12-29: "Make sure your armies can join the garrison in a keep, and make sure wars
can't end before they begin due to the 2 turn time limit if it takes 2 turns to get there. Also make
it easier to create and split your armies".

- **An army joins the garrison.** Ordered into a stronghold of its own side, it can *go inside*: its
  men fight behind the walls with the garrison. More men inside eat the stores faster, so a great
  army inside falls sooner to hunger than a small one.
- **The clock waits for the march.** Today a war ends after `whiteIdle` 3 half-years with no battle
  and no siege, and the count starts as the armies gather: 1 to gather, then 2 to arrive (4 provinces
  on foot). Of 6,314 wars in 32 games (2 seeds a house, both eras, 60 years) about 22% (1,402) ended
  with no battle and no siege. New rule: the count starts when an army first reaches the enemy's
  land, and does not run while an army of either side is marching to the war. A war nobody marches to
  still ends after 3 years, so the board does not fill with wars in name only. The 5-year limit is
  counted from the same moment.
- **Raise, split and join by hand.** Today the realm gets one army for every 10 provinces, 3 at most,
  each an equal share; a small realm cannot split at all, and no one can choose. New: tap an army for
  *Split* (halves, or a slider for the men and which carries the men-at-arms), *Join* when two stand
  in one province, and *Leave men here* to add to a garrison. Any realm may field up to 4. The ruler
  leads one, a grown son another; the rest have a captain, who leads less well, so splitting has a
  price. The bots split by the same rule.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| A stronghold holds | Half-years to fall, 9 runs an era | Under 15% fall in the first half-year |
| The map still moves | Provinces changing hands a century, 200 seeds | At least 60% of today's |
| Storm and starve are both right sometimes | Each forced in turn (gate:check) | Neither best on more than 70% of seeds |
| Wars begin before they end | Wars with no battle and no siege | Under 5% (22% now) |
| Armies stay believable | A side in a battle, last third | One in ten above 40 thousand at most, none above 100 |
| Every house stays in band | A refit of each era's standard, then gate:best | 10 to 35, pooled near 15 |

## Risks

- **Conquest gets slower.** Good play may win less by war, and small houses will live longer. That
  is why the refit is part of the work, not an afterthought.
- **The bots must learn it**, or they will sit under walls and the numbers will blame the rule.
- **Saves.** A game in progress gains garrisons at load; no old save is lost.

## The author's answers (2026-12-29: "Yes to all, start with the family tree")

1. Only capitals and keeps shield their neighbours; plain walls do not.
2. Garrisons are free with the walls.
3. The late-century limit on armies is taken with it, one refit for both.

## Status

Built 2026-12-29 ("Go ahead, with captains leading the extra armies"). The rules are
`src/engine/strongholds.js` (garrisons, stores, the shield) and `src/engine/armies.js` (going inside,
storm and starve, armies by hand); the war clock is `war.js metAt`. Both eras are refitted
(KILLGATE R41): all in band but 1347's Mamluks.

Where the build differs from the frame, and why:

- **Levies past 20 thousand grow as the power 0.4, not 0.6, and mercenaries add up to 35% of the
  levy, not 50%.** At 0.6 one late battle side in ten was above 77 thousand (16 games), against the
  mark of 40. So 40 thousand raises 26, and 100 raises 38.
- **A stronghold can be stormed only once a third of its stores are gone**, and no camp empties more
  than half of them in a half-year. Without both, a third of strongholds still fell at once.
- **A war with no land touching strikes the nearest province.** Such a war had no target at all and
  ended as it began. A general also passes over a target held against him for the next one, and a
  rival does not declare on a house it could not beat at home.
- A shield is any one stronghold next door; two of them must both fall.

Measured with one instrument on the old rules and the new, 8 games of a century an era (the storm
rows: 32 paired seeds an era, Legacy at the end, only the player's side forced):

| Claim | Pass | 1100 before | 1100 now | 1347 before | 1347 now |
|---|---|---|---|---|---|
| Strongholds that fall in the first half-year | under 15% | 61% of 33 | 0% of 41 | 38% of 21 | 0% of 52 |
| Provinces changing hands a game | 60% of before | 307 | 287 (93%) | 247 | 239 (97%) |
| Wars with no battle or siege | under 5% | 19.7% | **5.4%** | 17.3% | 3.8% |
| Late battle side, one in ten above | 40 thousand | 75.6 | **41.7** | 140.2 | 36.7 |
| Late battle side, the largest | 100 thousand | 129 | 54 | 179 | 59 |
| Storm better than starve | 30 to 70% | - | 63% (20 of 32) | - | 53% (17 of 32) |

Two marks are missed by a little in 1100 (5.4% against 5, 41.7 against 40), within what 8 games
can resolve. Of all towns, 68% and 66% still fall in their first half-year (79% and 85% before):
open towns with walls of 0 or 1 are meant to.
