# Middle Sea (working title): working rules

- Read `docs/SPEC.md` first in every new session (the design and every decision
  in the author's words), then `docs/KILLGATE.md` (what the numbers model
  showed, and the faults still open). Do not re-derive either from chat.
- Built with the HeirsOfRuin game-building skills (`Game-Workshop/skills/`).
  Read `game-building/SKILL.md` before writing game logic. Follow its stages
  and gates; skipping a stage is allowed, skipping it silently is not.
- The stage this repo is at is written at the top of `docs/KILLGATE.md`. No
  screen is drawn and no engine is scaffolded until the author has read the
  kill gate and approved a `docs/DESIGN.md`.
- The kill-gate model is `prototypes/killgate/`: the map of 1100 (`data.js`),
  the rules (`model.js`), the bots (`policies.js`). Every realm on the map runs
  the same policy builder as the player (game-building rule 7); a rival never
  gets a rule the player does not have. `npm run gate` prints the KILLGATE
  tables (about five minutes on four cores); `npm run gate:check` proves the
  model is deterministic and that every policy part and world switch changes
  the end state. Re-run both after any change to those three files and put the
  numbers, with their run counts and ± error, in the commit message.
- `npm run trace -- <house> <temperament> <seed>` prints one run as a chronicle.
  When a number surprises, read a trace before changing a rule: the first
  tables blamed the design for what was a bot defending with nothing to spend.
- Authority is the core. If a change makes authority do nothing that a large
  army does not, the gate's "THE CORE" table shows it (careful minus blob, with
  and without authority). Do not tune that gap away without the author's word.
- The careful bot is the reference for the win targets, not the best player.
  A strategy that beats it is not a fault; one that is best on most seeds is.
- History is from memory until checked. Who held what in 1100, rulers' ages and
  abilities, and every province's wealth and walls in `data.js` are marked
  unchecked. A checked claim goes in `docs/HISTORY.md` with its source.
- Real rulers start the era as they were. Heirs born in play are generated.
- The kit files `prototypes/killgate/rng.js` and `stats.js` are copies from
  Game-Workshop and are not edited here.
- Every commit runs `npm run check` first. Numbers in a commit message carry
  their run counts.
- Decisions go in the SPEC's dated table with the author's words quoted.
- Scratch files are `tools/_*.mjs` or `*.tmp.*` and are never committed.
  `dist/`, `out/`, `release/` are output and never committed.
- Do not open a pull request unless the author asks.
- Write for a reader who was not there: plain words, the failure behind each
  rule, the number that was measured.
