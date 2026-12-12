# Status (2026-12-12)

Read this first in a new session, then `SPEC.md`. Every commit updates it. Keep it under a page:
what is done goes into the frame or the KILLGATE round that did it, not here.

## Stage

- **Phase 2** (the first playable) is done: three of the author's centuries played and their
  notes built.
- **Phase 3** (calibration, `FRAME-phase3.md`, approved 2026-12-08): A to F built. Its exit is the
  author's verdict on look, density and how many decisions a winter holds.
- **Round 21** of the gate is measured on the refitted cuts (344 arms, 68,800 runs; the founded
  thrones 36,520 runs; gate:check 320 runs). `KILLGATE.md` round 21.
- **Round 22** (good play wary of the border, saving for its posts): gate:check is done (320 runs,
  89 of 92 parts change the end state, `KILLGATE.md` round 22); the whole gate is running,
  about a day from 2026-12-11 04:35.
- **Phase 4** (the vertical slice: one house at full depth, its events, era goals, the tutorial)
  is next. Its story layer is drafted in `FRAME-story.md`, not approved.
- **The second era** (the Pestilence, `FRAME-era2.md`) waits for Phase 4: the seam after Phase 3,
  the era after Phase 4.

## Waiting on the author

- `FRAME-levels.md` (draft): harder levels make the rivals plan, fight and grow better, and
  standard moves up to where the bot wins about 15% (no house under 10%). Four questions.
- `FRAME-works.md` (draft): gold late in a century buys the state armourers' designs and great
  works of 10 to 30 years that count in Legacy. Four questions.
- Phase 3's verdict: the look sheets (the artifact "look sheets"), light and dark.
- `FRAME-story.md`: what a story in the campaign is, and which house is the slice.
- Fourteen founded thrones never win in round 21; Norway rose from 5% to 83%. Keep the spread
  (his word of 2026-12-04) or refit them. Castile's fall (43% to 13%) is a bot fault (below).

## Open faults

- Three parts change no end state at 40 seeds (the three rising answers, 1 to 2 of 40 in round
  22): the rising card comes up in about 7 of 40 strategic runs. Rare, not inert by design.
- The two bot faults round 21's traces found are fixed as parts of good play, wary and posts
  first (KILLGATE round 22: +3.1 ±3.2 points of wins pooled, 1,920 paired runs; inside the
  noise, taken because it removes the mis-plays). Round 22's whole gate is running; it resumes
  after the container is recycled (it was, four times during gate:check). Sicily's patronage and war, and Byzantium's over-reach before its kin answer, are
  not traced yet.
- The matters' own lines (`src/data/matters.text.js`) have not had the prose pass.
- Gold piles up unspent in a person's hands: 2,104, 1,262 and 3,033 at the end of the author's
  three measured centuries (`FRAME-phase3.md` §9). Framed in `FRAME-works.md`.
- A building begun in a province's last free slot never stood, for every realm (found by the
  author 2026-12-12). Fixed on the branch `fix-last-slot` (`tech.js`, `test/buildings.test.js`,
  golden set re-hashed). 160 strategic runs paired by seed: win −1.3 ±3.4 points, Legacy
  0.00 ±0.04, no measured change in balance. It joins after round 22's gate; its gate is round 23.

## Recently done

- 2026-12-10: good play no longer opens a war while a stronger neighbour eyes it, and saves for
  a trading post before wealth and walls.
- 2026-12-10: by night the realm and bound maps show each house's own colour (the author:
  "Dark mode is too dark").
- 2026-12-10: a sitter on matters from another house and on the demand and summons cards; a
  page keeps its place on a tap; the whole army refilled at once; rounds 1 to 16 moved to
  `archive/KILLGATE-rounds-1-16.md`; the SPEC's Rejected table.
- 2026-12-09: the manuscript look, the dark mode, the name Borrowed Crowns, the second era chosen.

## Branches

- `ccr-1cf0cb85` (2026-12-01, Phase 1 step 1) is stale and left unmerged on purpose: its STATUS
  and Rejected table were redrawn here from today's state.
