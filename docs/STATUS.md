# Status (2026-12-15)

Read this first in a new session, then `SPEC.md`. Every commit updates it. Keep it under a page:
what is done goes into the frame or the KILLGATE round that did it, not here.

## Stage

- **Phase 3 is closed for the 1100 era** (the author, 2026-12-14: look sheets approved, light and
  dark). Rounds 22 and 23 are in `KILLGATE.md`.
- **Capture in battle** (`FRAME-captive.md`) is merged with rounds 22 and 23 and now with levels
  (2026-12-15, this branch). Measured alone on the round 21 engine (`KILLGATE.md` R22c, 70,400
  runs): good play −0.9 ±1.3 ~ pooled. gate:check on the merge before levels (R23c): 90 of 93
  parts live, the three rare rising answers flagged.
- **Phase 4** (the vertical slice) has begun. The portrait set is approved and drawn for every
  sitter (2026-12-15). Battles now give each side's losses, and a regiment's share of its side's
  loss follows how it met the enemy (`army.js lossOf`; SPEC 2026-12-15).
- **Levels** (`FRAME-levels.md`, approved 2026-12-14) are built: each level makes the rivals play
  better (a share turned to strategic play), fight harder against the player only, and earn more;
  standard aims at 15% for the bot, no house under 10%. **Refitted with capture** (round 24,
  15,200 runs): gate:best 13.9 ±0.9% pooled, every house 11.5 to 15.5 (1,600 runs). Battle
  losses merged in (gate:best 14.3 ±0.9, paired +0.3 ±1.0 ~; Sicily 9.0 ±2.0, Rum 22.0 ±2.9,
  +7.5 ±3.2). Merged into the default branch (the author, 2026-12-15); the whole gate runs there
  next, for capture, the refit, levels and losses together. Refit again only if it puts a house
  outside 10 to 35.
- **The title is the era picker**: 1100 opens; 1347 says coming soon; two more are in development.
- **The second era** (the Pestilence, `FRAME-era2.md`): the seam after Phase 3, the era after
  Phase 4.

## Testing (the author, 2026-12-14)

After each change: `npm run check` and `npm run gate:best` (strategic play, 8 houses, 200 seeds,
1,600 runs, about an hour; `--vs=<hash>` pairs it against an earlier cache). The whole gate and
gate:check only at the end of a phase, never on an unmerged branch.

## Planned (from the author's Castile century, 2026-12-14)

- **a. Matters run dry after 1150**: 39 and 37 in the first two quarter-centuries, then 5, then 2.
  Each kind may come up only 4 times a century. Spread or renew them.
- **b. One-answer matters**: 9 of 21 kinds always got the same answer (garrison 10 of 10 on
  unrest, gift 10 of 10 on vassals). Make each a real choice; measure the answers as parts.
- **c. Castile's pacing**: the Almoravid war of the first winter decides the century; nothing
  threatened after 1121. A softer opening; a late rival or coalition.
- **d. Late gold**: all 10 provinces at wealth 6, about 1,140 gold to gifts and piety. Bohemia,
  Bergen, Estonia and Lithuania became vassals for 40 to 50 gold each. Not a missing check: envoy
  reach (`world.js reachOf`, 4 hops) counts from every bound realm's land and every trading-post
  hub as well as the realm's own, so each vassal carries the reach on to the next. Proposed:
  binding counts reach from the realm's own land only. `FRAME-works.md` (draft) is the outlet
  proposed for the gold.

## Waiting on the author

- `FRAME-works.md` (draft): late gold buys designs and great works that count in Legacy.
- `FRAME-story.md`: what a story in the campaign is, and which house is the slice.
- Fourteen founded thrones never win in round 21: keep the spread or refit them.

## Open faults

- Capture (R22c): strategic play ahead of wide past the noise on 4 of 8 houses (6 without);
  Castile and Rum fall below, Jerusalem loses 7.5 ±3.7 points. The author: re-read on the merged
  engine's whole gate; a one-house capture rule only if Castile and Rum are still below there.
- The ransom is almost never paid whole (0.6 a run against 8.4 by instalments). Kept at 10
  half-years by the author; flag it again if held rulers stall games in playtests.
- The fit floors each harder level's cut at the level below's (`sim/hardlib.js`); with the rival
  dials Byzantium, Sicily and the Fatimids take one cut at all three levels, and Byzantium's
  harder levels win 3.0 and 0.5 against aims of 7.5 and 3.8 (round 24). A floor on the win
  would fix it; it moves numbers, so it waits for the author.
- Three rising answers change no end state at 40 seeds (round 22, R23c): rare, not inert by design.
- Castile did not move with wariness; Sicily's patronage cost and Byzantium's kin answer are not
  traced yet.
- The matters' own lines (`src/data/matters.text.js`) have not had the prose pass.

## Recently done

- 2026-12-15: battle losses by matchup and the portraits merged with capture.
- 2026-12-15: the cuts refitted with capture and levels (round 24).
- 2026-12-15: levels merged into the capture branch; gate:check R23c on the merge before them.
- 2026-12-14: capture merged with rounds 22 and 23 (this branch). Levels built (dials, the per-level fit, the picker's words); the era picker;
  `gate:best`; the author's six answers in the SPEC.
- 2026-12-12: round 22's whole gate (72,000 runs); the last-slot fix; the cuts refitted (round
  23); the draft frames, levels and works.
- 2026-12-10: good play wary of the border; night maps in each house's colour; a sitter on
  matters; rounds 1 to 16 archived; the SPEC's Rejected table.

## Branches

- `ccr-b8901e1a-bbp9z2` (the capture branch) holds rounds 22, 23, the slot fix and levels with
  capture. The refit and the whole gate run on it.
- `ccr-1cf0cb85` (2026-12-01) is stale and left unmerged on purpose.
