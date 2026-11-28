# Middle Sea (working title)

A grand strategy game on a real map of Europe and the Middle East. You are a
dynasty ruling a state, era by era between 1000 BCE and 1600 CE. Each
generation you build the ruler's authority, spend it on the map, and find out
whether the heir can hold what you painted.

Turn-based, offline, installable on a phone, no server: the same constraints as
the other HeirsOfRuin games.

## Where it is

Stage 2 of the game-building workflow: a numbers-only model of the first era
(1100 to 1200) has been run. There is no game to play yet. What the model found
is `docs/KILLGATE.md`.

| Path | What |
|---|---|
| `docs/SPEC.md` | The design and every decision, in the author's words |
| `docs/KILLGATE.md` | What the numbers model showed, and the faults still open |
| `prototypes/killgate/data.js` | The map of 1100 (120 provinces, 58 realms) and every tuned number |
| `prototypes/killgate/model.js` | The rules: authority, load, loyalty, succession, war, marriage, vassals |
| `prototypes/killgate/policies.js` | The bots: one builder for the player's arms and every rival's temperament |
| `prototypes/killgate/gate.js` | The kill-gate tables |
| `prototypes/killgate/check.js` | Determinism, progress, and the inert-part check |
| `prototypes/killgate/trace.js` | One run as a chronicle |

## The instruments

Node 20 or later; no dependencies.

```
npm run gate                         # the KILLGATE tables, 200 seeds an arm (about 5 minutes on 4 cores)
npm run gate:check                   # deterministic, every run moves its clock, nothing declared is decoration
npm run trace -- byz careful 7919    # one run, read as a chronicle
```

The history in the model is from memory and unchecked; every number is tuned,
not sourced.
