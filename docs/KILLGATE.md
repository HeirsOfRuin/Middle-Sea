# Kill gate: results

**Where the build is (2026-11-30):** Stage 4, Phase 1 of the approved
`docs/DESIGN.md`, with the first two playtests answered (DESIGN §14 and §15).
Round 9 (below) is the current measurement. Before round 5: Stage 4, Phase 1 of the approved
`docs/DESIGN.md`. The model was moved into the engine (`src/engine/`) and this
prototype retired; the engine reproduces round 4 (DESIGN §13). This file is now
the record. Round 4 below was the last round of the numbers model. The holy war
(`docs/FRAME-holywar.md`, approved) and proportional influence are built in.
What is still wrong is tuning, not structure, and is carried into the engine
(R4.3). No screen is drawn and no engine is scaffolded until the author approves
`docs/DESIGN.md`.

Round 4 is the current model and verdict; `npm run gate` reproduces it (about
33 minutes on four cores). Rounds 3, 2 and 1 are the record, in `docs/archive/KILLGATE-rounds-1-3.md`.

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

# Rounds 3, 2 and 1

Moved verbatim to `docs/archive/KILLGATE-rounds-1-3.md` (2026-12-01): the
record of 2026-11-28, with the model, verdicts, the core with authority
switched off, and the faults put to the author at the time. Read it when the
work touches that history; nothing in it is current.
