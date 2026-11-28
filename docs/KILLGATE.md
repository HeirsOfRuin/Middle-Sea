# Kill gate: results

**Where the build is (2026-11-28):** Stage 2 of the game-building workflow,
round 1. The numbers model of the first era has been built and run. No screen is
drawn and no engine is scaffolded. Next: the author reads this page and decides
the open faults (section 4); then the Stage 3 design proposal, `docs/DESIGN.md`.

## 1. What the model is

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

## 2. Verdict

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

## 3. What changed during the round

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

## 4. Faults open, for the author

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

## 5. What the author is asked

1. Read faults A to E and pick a direction for each (the recommendations stand
   if not).
2. Confirm or change the win targets: careful play wins about 30% and reaches
   the top three about 10%.
3. Whether the 1100 map (who held what, `prototypes/killgate/data.js`) should be
   checked before the design proposal, or alongside it.
