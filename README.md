# Middle Sea (working title)

A grand strategy game on a real map of Europe and the Middle East. You are a
dynasty ruling a state, era by era between 1000 BCE and 1600 CE. Each
generation you build the ruler's authority, spend it on the map, and find out
whether the heir can hold what you painted.

Turn-based, offline, installable on a phone, no server: the same constraints as
the other HeirsOfRuin games.

## Where it is

Stage 2 of the game-building workflow, round 2: a numbers-only model of the
first era (1100 to 1200) has been run twice, the second time on a fact-checked
map. There is no game to play yet. What the model found is `docs/KILLGATE.md`;
what was checked about 1100, and against what, is `docs/HISTORY.md`.

| Path | What |
|---|---|
| `docs/SPEC.md` | The design and every decision, in the author's words |
| `docs/KILLGATE.md` | What the numbers model showed, and the faults still open |
| `docs/DESIGN.md` | The Phase 0 design proposal: stack, architecture, screens, look, build plan (waiting for approval) |
| `docs/FRAME-holywar.md` | Crusade and jihad: the approved design, and what changed when it was built |
| `docs/HISTORY.md` | Every historical claim in the model, its source and how far it is checked |
| `prototypes/killgate/data.js` | The map of 1100 (120 provinces, 63 realms) and every tuned number |
| `prototypes/killgate/model.js` | The rules: authority, load, loyalty, succession, war, marriage, vassals, trade, fear |
| `prototypes/killgate/policies.js` | The bots: one builder for the player's arms and every rival's temperament |
| `prototypes/killgate/gate.js` | The kill-gate tables |
| `prototypes/killgate/check.js` | Determinism, progress, and the inert-part check |
| `prototypes/killgate/trace.js` | One run as a chronicle |

## The instruments

Node 20 or later; no dependencies.

```
npm run gate                         # the KILLGATE tables, 200 seeds an arm (about 33 minutes on 4 cores)
npm run gate:check                   # deterministic, every run moves its clock, nothing declared is decoration
npm run trace -- byz careful 7919    # one run, read as a chronicle
```

Who held what in 1100 is checked against tertiary sources (`docs/HISTORY.md`); every number is tuned,
not sourced.
