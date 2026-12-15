# Frame: harder levels that make the rivals better (approved 2026-12-14, built)

The author, after his Fatimid century (2026-12-12): "I agree it needs to be made harder, but the
current hard just reduces the income and levy correct? It should also make the other realms get
bonuses, like better "thinking" better fighting or building strategies, etc."

## 1. What a level does today

Only one thing: it cuts the **player's** income and levy (`realm.js kept`; the cut per house is
fitted by `sim/hard.js` into `src/data/hard.js`). The rivals are the same at every level. So a
harder level is a poorer player against the same world, and nothing the player meets plays any
better. That is what the author's words point at.

Three centuries say the standard level is too easy for a person: each ended above 96 to 99 of
every 100 of the bot's runs at its level (`FRAME-phase3.md` §9).

## 2. Proposal: a level is four dials, not one

| Dial | What it does | Standard (new) | Hard | Harder |
|---|---|---|---|---|
| **Thinking** | Each rival's temperament is drawn as today, then turned to the strategic temperament (the bot's good play: wary of the border, saves for posts, judges holy wars) with this chance. Redrawn at each succession, as today | 1 in 4 | 1 in 2 | 3 in 4 |
| **Fighting** | Rivals' battle power against the player, times | 1.05 | 1.10 | 1.15 |
| **Building** | Rivals' income, times (more gold for buildings, walls, posts, men) | 1.05 | 1.10 | 1.20 |
| **The player's cut** | As today, but now the fine dial: fitted per house after the three above, so each house lands on its target | fitted | fitted | fitted |

The numbers in the table are a starting point, not the design: `sim/hard.js` is extended to fit
the player's cut with the three rival dials set, and the dials themselves are moved only if a
cut comes out at zero or negative (a house too hard even with no cut).

**Fighting counts against the player only.** Applied to every rival in every battle, it would
change every war between rivals as well, and through them who rises; applied only when the
player is on the other side, the world plays as it does today and only the player feels it. This
breaks "one rule for the player and every rival" in the same way the cut does today: a number on
who, not a different rule. It is written down here so it is a choice, not a drift.

**Thinking changes the world.** More rivals in good play means a world that expands with care,
keeps its walls and trades. The gate measures it like any other world switch.

## 3. Where the levels sit

Today the strategic bot wins about 30% at standard (19 to 37.5% by house). The proposal moves
standard to where the bot wins **about 15%, and no house under 10%** (the author's floor,
2026-12-02: "I think 10 should be our minimum."). Hard and harder keep their shares of standard as today (half and a quarter). The
tutorial (Sicily) is not changed (the author, 2026-11-30: "It's fine for the tutorial.").

The bot is the player in every measurement, so it is the bot's win that is fitted; the author's
next centuries say whether the new standard lands near his band.

## 4. What the player sees

On the house picker, a level says in words what it does: "Your rivals plan better, fight harder
and grow richer" with a tap for the working (the chance, the edge, the income), and the bot's win
at that level as today.

## 5. Questions, with the defaults taken if he says "go with your recommendations"

1. **The three bonuses**: thinking, fighting, building, all three (default), or a subset.
2. **Fighting against the player only** (default), or every rival in every battle.
3. **The new standard**: the bot wins about 15%, no house under 10% (default), or about 20%.
4. **Saves already begun** keep the level they were begun at (default).

## 6. Build and measure

1. The three dials in `src/data/tuning.js` (`D.hard[level].think`, `.edge`, `.income`), read in
   `realm.js` (temperament draw, income) and `war.js` (battle power).
2. Policy and gate: gate:check proves each dial changes the end state; `sim/hard.js` fits the
   player's cut with the dials on, 200 seeds a house and level.
3. The full gate at the new standard, as a round of KILLGATE.
4. The picker's words.

Not before the slot fix (round 23) has its gate, so that each change is measured on its own.

## 7. Approved and built (2026-12-14)

The author: "(1) all three rival bonuses (thinking, fighting, building), at varying strengths by
level; (2) fighting bonus against the player only, as long as balancing still works; (3) new
standard: bot wins about 15%, no house under 10%; (4) saves already begun keep their level (only
playtests). Build it."

- The dials are `D.hard[level].think / .edge / .income` in `src/data/tuning.js`, at the table's
  numbers. `turn.js newGame` writes them into the save (`opts.dials`) when a game begins; a save
  without them plays without them, so a game begun before keeps its level. None in the tutorial.
- Thinking: `realm.js drawTemper` turns a drawn temperament to strategic with the chance, on a
  stream of its own (every other draw falls as before), at the start and at each succession. A
  measurement that sets every temperament is left as set.
- Fighting: `armies.js odds`, the one estimate of a battle, multiplies a side by the edge when
  the player is on the other side and not on its own.
- Building: `realm.js income`, a rival's whole income (land, trade, council).
- World switches `noThink`, `noEdge`, `noRich` (gate:check proves each changes the end state).
- The fit: one grid at one level's dials cannot read off all three levels, so `sim/hard.js` now
  searches each house and level with its own dials on (`hardlib.js fitLevels`: standard uncut,
  then three rounds of cuts toward the aim). Standard aims at `D.standardAim` 15 for every house,
  cut or boosted; hard and harder at half and a quarter of it. Founded thrones the same way
  (`sim/difficulty.js`), their standard uncut.
- The picker says "Each step up, your rivals plan better, fight harder and grow richer", with
  the working behind a tap.
- Not yet: the refit itself and the whole gate. Both run on the engine merged with the capture
  branch (the author: "then one full run measures capture, refit and levels together").
