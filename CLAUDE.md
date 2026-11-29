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
  tables (about 33 minutes on four cores: run it in the background with a
  long time limit); `npm run gate:check` proves the
  model is deterministic and that every policy part and world switch changes
  the end state. Re-run both after any change to those three files and put the
  numbers, with their run counts and ± error, in the commit message.
- `npm run trace -- <house> <temperament> <seed>` prints one run as a chronicle.
  When a number surprises, read a trace before changing a rule: the first
  tables blamed the design for what was a bot defending with nothing to spend.
- Authority is the core. If a change makes authority do nothing that a large
  army does not, the gate's "THE CORE" table shows it (strategic minus blob,
  with and without authority; careful minus blob is kept, but since round 3 it
  mostly measures the careful bot's habit of buying authority). Do not tune
  that gap away without the author's word.
- The author's rule (round 2): strategic play beats both timid (careful) and
  aggressive (wide, blob) play on most houses, and sitting still loses unless
  the realm goes heavily into trade and diplomacy. The gate's "THE AUTHOR'S
  RULE" table shows it; a change that breaks it needs the author's word.
- The win targets (about 30% win, 10% top three) describe strategic play
  (the author, round 2). A single style that is best on most seeds of a house
  is a fault; strategic play, which is every style chosen well, being best is
  not. Building pays inside good play but never wins alone; wide expansion with
  no building is not viable. The gate's "THE PARTS OF GOOD PLAY" table shows
  both. Jerusalem is the hardest house; Rum is hard.
- Legacy counts land at its 1100 wealth (building at home does not raise it),
  against the house's 1100 holdings or 6, whichever is larger. Contested
  influence: the strongest in a province takes 60%. A win needs Legacy of 1.1
  or more and the top third of the ladder.
- Crusade and jihad are the era's major mechanic (the author). Their design is
  `docs/FRAME-holywar.md`; nothing of it is built until the author approves.
- History is from memory until checked. `docs/HISTORY.md` holds every checked
  claim, its source and how far it goes (tertiary so far). A claim not in it
  is unchecked. Rulers' abilities and every province's wealth and walls are
  judgement, not sourced.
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
