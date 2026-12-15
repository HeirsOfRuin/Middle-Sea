# Status (2026-12-15)

Read this first in a new session, then `SPEC.md`. Every commit updates it. Keep it under a page:
what is done goes into the frame or the KILLGATE round that did it, not here.

## Stage

- **Phase 2** (the first playable) is done: three of the author's centuries played and their
  notes built.
- **Phase 3** (calibration, `FRAME-phase3.md`, approved 2026-12-08): A to F built. Its exit is the
  author's verdict on look, density and how many decisions a winter holds.
- **Round 22** (good play wary of the border, saving for its posts) is measured: 360 arms,
  72,000 runs, and gate:check (320 runs, 89 of 92 parts change the end state). Strategic wins
  30.9 ±1.2% (round 21: 27.1), +3.9 ±1.4 paired; almost all of it Sicily. `KILLGATE.md` round 22.
- **Round 23**: the last-slot fix merged and the cuts refitted on it (18,400 runs). Every house
  wins 21 to 33% at standard; Sicily 25.5 ±3.1 at a cut of 42%. `KILLGATE.md` round 23. The
  whole gate waits for the author's answer on `FRAME-levels.md`.
- **Capture in battle** (`FRAME-captive.md`) is merged in (2026-12-14). Measured alone on the
  round 21 engine (`KILLGATE.md` R22c, 70,400 runs): good play −0.9 ±1.3 ~ pooled. With capture
  off the merged engine is byte-identical to round 23. gate:check on the merged engine (R23c,
  320 runs): 90 of 93 parts change the end state, the same three rare rising answers flagged. The author wants one whole gate for capture, the refit and the levels together: it waits
  for `FRAME-levels.md`.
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

- Capture (R22c): strategic play ahead of wide past the noise on 4 of 8 houses (6 without);
  Castile and Rum fall below, Jerusalem loses 7.5 ±3.7 points. The author: re-read on the merged
  engine; a one-house capture rule only if Castile and Rum are still below the line there.
- The ransom is almost never paid whole (0.6 a run against 8.4 by instalments). Kept at 10
  half-years by the author; flag it again if held rulers stall games in playtests.
- Three parts change no end state at 40 seeds (the three rising answers, 1 to 2 of 40 in round
  22): the rising card comes up in about 7 of 40 strategic runs. Rare, not inert by design.
- Sicily won 48.0 ±3.5% at its old cut in round 22; refitted to 42% it wins 25.5 ±3.1 (round
  23). Not yet confirmed by the whole gate.
- Castile did not move with wariness (17.5 against 17.0, +0.5 ±3.6). Sicily's patronage cost
  (12.5 ±4.0) and Byzantium's kin answer (44 of 200 runs, 1 won) are not traced yet.
- The matters' own lines (`src/data/matters.text.js`) have not had the prose pass.
- Gold piles up unspent in a person's hands: 2,104, 1,262 and 3,033 at the end of the author's
  three measured centuries (`FRAME-phase3.md` §9). Framed in `FRAME-works.md`.

## Recently done

- 2026-12-15: gate:check on the merged engine (R23c, 90 of 93 live).
- 2026-12-14: capture merged with rounds 22 and 23; golden set re-hashed.
- 2026-12-11: capture's whole gate (R22c, 70,400 runs).
- 2026-12-12: round 22's whole gate (72,000 runs); the last-slot fix; the cuts refitted; the two
  draft frames, levels and works.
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
