# Borrowed Crowns (formerly Middle Sea): working rules

- Read `docs/STATUS.md` first in every new session (the stage, what waits on
  the author, the open faults; under a page), then `docs/SPEC.md` (the design
  and every decision in the author's words, and at its end the Rejected table:
  read it before proposing anything), then `docs/DESIGN.md` (approved: the
  architecture, screens and build plan, and at its end what each phase built),
  then `docs/KILLGATE.md` (what the numbers model showed). Do not re-derive any
  of it from chat. `docs/archive/` holds rounds 1 to 16 verbatim; read it only
  when the work touches what they measured.
- Every commit updates `docs/STATUS.md`. What is finished moves out of it into
  the frame or the KILLGATE round that did it; it never grows past a page.
- Built with the HeirsOfRuin game-building skills (`Game-Workshop/skills/`).
  Read `game-building/SKILL.md` before writing game logic. Follow its stages
  and gates; skipping a stage is allowed, skipping it silently is not.
- The stage this repo is at is written in `docs/STATUS.md`.
- **The second era is decided** (`docs/FRAME-era2.md`, 2026-12-09): the
  Pestilence, winter 1347 to 1453. Its history is checked now; the seam that
  lets the engine run more than one era is built after Phase 3; the era after
  Phase 4. The game is called Borrowed Crowns; every internal name (storage
  keys, the app id, file names, the repo) stays `middle-sea` on purpose.
- **The engine is the only model.** The kill-gate prototype was moved into
  `src/engine/` by subject and retired in Phase 1, after 336 runs ended
  byte-identical. The rules are `src/engine/` (one subject a file); the map of
  1100 and its realms `src/data/era1100.js`; every tuned number
  `src/data/tuning.js`; the bots' policy builder `src/engine/policy.js`.
- **One rule for the player and every rival** (game-building rule 7). Every
  realm decides from the winter as it stands, then the decisions are carried
  out. `test/verbs.test.js` holds that a policy driving the player's verbs
  (`game.js advance`) ends byte-identical to the same policy driving the rules.
  Keep it true: what is measured is what is played.
- **The golden set.** `test/golden.test.js` hashes twelve fixed centuries. A
  neutral refactor leaves them unchanged. A change meant to move the numbers
  runs `npm run golden`, and its commit says so and carries the re-measured gate.
- **The gate.** `npm run gate` prints the kill-gate tables from the engine, 200
  seeds an arm (344 arms, 68,800 runs with eight houses: about 24 hours on four
  cores at 48 runs a minute, measured 2026-12-09; it was 3 hours when it had a
  fraction of the arms. Run it detached; it resumes from its cache after a
  restart, and plays its arms in order, so the core tables, the first 96 arms,
  are in the cache after about 7 hours). `npm run gate:check` proves the rules are deterministic and
  that every policy part and world switch changes the end state.
- **When to measure** (the author, 2026-12-14): after each change to `src/engine/`
  rules, `src/data/tuning.js`, `src/data/hard.js` or `src/data/era1100.js`, run
  `npm run check` and `npm run gate:best` (strategic play, 8 houses × 200 seeds,
  1,600 runs, about an hour), and put its numbers, with their run counts and
  ± error, in the commit message. The whole gate and gate:check run only at the
  end of a phase, and never on an unmerged branch.
- `npm run trace -- <house> <temperament> <seed>` prints one run as a chronicle.
  When a number surprises, read a trace before changing a rule: the first
  tables blamed the design for what was a bot defending with nothing to spend.
- Authority is the core. The gate's "THE CORE" table shows strategic minus
  blob, with and without authority. Do not tune that gap away without the
  author's word.
- The author's rule (round 2): strategic play beats both timid (careful) and
  aggressive (wide, blob) play on most houses, and sitting still loses unless
  the realm goes heavily into trade and diplomacy. The gate's "THE AUTHOR'S
  RULE" table shows it; a change that breaks it needs the author's word.
- The win targets (about 30% win, 10% top three) describe strategic play. A
  single style that is best on most seeds of a house is a fault; strategic play
  being best is not. Building pays inside good play but never wins alone; wide
  expansion with no building is not viable. Jerusalem is the hardest house;
  Rum is hard; Sicily is the tutorial start.
- Legacy counts land at its 1100 wealth plus half of every level gained since
  (until 2026-12-01 only the 1100 wealth: building never paid), against the house's
  1100 holdings or 6, whichever is larger. Influence is contested in proportion: influence
  squared over the sum; under a tenth of the leader's, nothing. A win needs
  Legacy of 1.1 or more and the top quarter of the ladder (the top third
  until 2026-12-01, when strategic play won 41%).
- Crusade and jihad are the era's major mechanic (`docs/FRAME-holywar.md`,
  approved and built). Its open faults (DESIGN, Phase 1 exit) are tuned in the
  engine, measured with the gate.
- **A turn is never a couple of buttons and "next"** (the author). Every winter
  brings matters to decide (DESIGN §4); each matter's answers are measured like
  policy parts. **The grip is never simplistic** (the author): its full working
  is one tap away (DESIGN §6).
- The screens read `view()` and send choices to `advance()`; they compute
  nothing. Every number shown comes from the engine.
- The map is generated: `npm run map` builds `src/data/map.js` from Natural
  Earth (downloaded once into `.map-cache/`, not committed). Never hand-edit it;
  change `tools/build-map.mjs`.
- The engine's modules import each other in a ring, as the rules call each
  other. `tools/bundle.js` links rings after every module has run; a module's
  top-level code may use an import only from outside its ring (data, the map
  graph).
- History is from memory until checked. `docs/HISTORY.md` holds every checked
  claim, its source and how far it goes (tertiary so far). Rulers' abilities
  and every province's wealth and walls are judgement, not sourced.
- Real rulers start the era as they were. Heirs born in play are generated.
- Saves are contracts: key `middlesea.save`, never renamed; `v` in the payload;
  a migration and a fixture (`npm run fixture`, before the version goes up) for
  every shipped version.
- Kit copies are not edited here: `src/engine/rng.js`, `sim/stats.js`,
  `sim/measure-lib.js`, `sim/run.js`, and the `tools/` from game-scaffold
  except `tools/bundle.js` (its ring linking is a local change, to go back to
  Game-Workshop). A fault found in a kit file is fixed in Game-Workshop.
- Every commit runs `npm run check` first (tests, a bot batch, the bundle, the
  bundle check, the phone smoke). Look at the smoke's screenshots in
  `out/shots/` after any screen change. Numbers in a commit message carry
  their run counts.
- Decisions go in the SPEC's dated table with the author's words quoted.
- Scratch files are `tools/_*.mjs` or `*.tmp.*` and are never committed.
  `dist/`, `out/`, `release/` are output and never committed.
- Do not open a pull request unless the author asks.
- Write for a reader who was not there: plain words, the failure behind each
  rule, the number that was measured.
