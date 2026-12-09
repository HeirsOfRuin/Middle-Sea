# Borrowed Crowns (formerly Middle Sea)

A grand strategy game on a real map of Europe and the Middle East. You are a
dynasty ruling a state, era by era between 1000 BCE and 1600 CE. Each
generation you build the ruler's authority, spend it on the map, and find out
whether the heir can hold what you painted.

Turn-based, offline, installable on a phone, no server: the same constraints as
the other HeirsOfRuin games.

## Where it is

Phase 1 of the approved design (`docs/DESIGN.md`): the engine and its
instruments. The rules of the first era (1100 to 1200) are whole and run in the
browser. After the first playtest the map is the main screen (tap a province
to act there), with panels for the court, war orders, the family and trade
(`docs/DESIGN.md` §14). Phase 2 is the first playable.

## Playing it

```
npm run build                        # dist/middle-sea.html: one file, opens from a phone's downloads
npm run serve                        # or open http://localhost:8000 for the installable site
```

## Layout

| Path | What |
|---|---|
| `docs/SPEC.md` | The design and every decision, in the author's words |
| `docs/DESIGN.md` | The approved design: stack, architecture, screens, look, build plan, and what each phase built |
| `docs/KILLGATE.md` | What the numbers model showed in four rounds |
| `docs/FRAME-holywar.md` | Crusade and jihad: the approved design, and what changed when it was built |
| `docs/FRAME-trade.md` | Trade with things to do: a proposal waiting on the author |
| `docs/FRAME-newhouse.md` | A house of your own: B (any throne of 1100) built; A (a lord inside a kingdom) waiting |
| `docs/FRAME-council.md`, `docs/FRAME-objectives.md`, `docs/FRAME-battle.md` | Proposals after playtest 2, waiting on the author |
| `docs/HISTORY.md` | Every historical claim in the game, its source and how far it is checked |
| `src/data/era1100.js` | The map of 1100: 122 provinces, 63 realms, rulers, holy places |
| `src/data/tuning.js` | Every tuned number |
| `src/data/map.js` | GENERATED from Natural Earth by `tools/build-map.mjs` |
| `src/engine/` | The rules, one subject a file; `game.js` is the facade the screens use |
| `src/engine/policy.js` | The policy builder: the bots' and every rival's choices |
| `src/ui/` | The screens; they compute nothing |
| `sim/` | The measurement kit, the gate (`gate.js`), the model check (`check.js`), the chronicle (`trace.js`) |
| `test/` | Invariants, the save contract, the verbs test, the golden set |

## The instruments

Node 20 or later; no dependencies.

```
npm run check                        # every commit: tests, a bot batch, the bundle, the phone smoke
npm run gate                         # the kill-gate tables from the engine, 200 seeds an arm (about 33 minutes on 4 cores)
npm run gate:check                   # deterministic, and nothing declared is decoration
npm run trace -- sicily strategic 7919   # one century, read as a chronicle
node sim/matters.js [40]              # each winter matter's answers against each other, paired by seed
node sim/difficulty.js [40]           # every throne of 1100 for a founded house; writes src/data/difficulty.js
node sim/plans.js [40]                # each battle plan forced, against the judged plans, paired by seed
npm run sim -- --runs=50 --by=policy,start   # the measurement kit, through the player's verbs
npm run map                          # rebuild the map from Natural Earth
```

Who held what in 1100 is checked against tertiary sources (`docs/HISTORY.md`);
every number is tuned, not sourced.
