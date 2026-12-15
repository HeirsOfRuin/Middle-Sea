# Status (2026-12-15)

Read this first in a new session, then `SPEC.md`. Every commit updates it. Keep it under a page:
what is done goes into the frame or the KILLGATE round that did it, not here.

## Stage

- **Phase 3 is closed for the 1100 era** (the author, 2026-12-14: look sheets approved, light and
  dark). Rounds 22 and 23 are in `KILLGATE.md`.
- **Phase 4** (the vertical slice) has begun. The portrait set is approved and drawn for every
  sitter (2026-12-15). Battles now give each side's losses, and a regiment's share of its side's
  loss follows how it met the enemy (`army.js lossOf`; SPEC 2026-12-15).
- **Levels** (`FRAME-levels.md`, approved 2026-12-14) are built: each level makes the rivals play
  better (a share turned to strategic play), fight harder against the player only, and earn more;
  standard aims at 15% for the bot, no house under 10%. The cuts are **not yet refitted**: that
  runs (`node sim/hard.js`, about 16,000 runs) on the engine merged with the capture branch, then
  one whole gate measures capture, refit and levels together. Until then `src/data/hard.js` holds
  round 23's cuts, fitted without the dials.
- **Measured since the levels** (gate:best, 1,600 runs each, paired): the dials alone 16.4 ±0.9%
  (−11.9 ±1.3 from 28.3); regiment losses by matchup 14.9 ±0.9 (−1.4 ±1.0); details in the commits.
- **With the matters spread and re-priced** (gate:best, 1,600 runs, paired with ced937fc1695):
  16.6 ±0.9% (+1.7 ±1.2); top three 6.9 ±0.6. Byzantium 9.5 (under the floor; −2.0 ±2.8, inside
  the noise), Castile 16.5, Sicily 10.5, Rum 16.5, Jerusalem 18.0, Hungary 15.5, England 24.0,
  the Fatimids 22.5 (+8.0 ±3.5, the one change past 2 SE; not yet traced). The cut refit, run
  on the merged engine, is what brings each house back into its band.
- **The title is the era picker**: 1100 opens; 1347 says coming soon; two more are in development.
- **The second era** (the Pestilence, `FRAME-era2.md`): the seam after Phase 3, the era after
  Phase 4.

## Testing (the author, 2026-12-14)

After each change: `npm run check` and `npm run gate:best` (strategic play, 8 houses, 200 seeds,
1,600 runs, about an hour; `--vs=<hash>` pairs it against an earlier cache). The whole gate and
gate:check only at the end of a phase, never on an unmerged branch.

## Planned (from the author's Castile century, 2026-12-14)

- **a and b are built** (2026-12-15; SPEC): matters spread over the century; gold prices by
  means; a raid and a courteous match remembered; refugee and feud answers re-costed.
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

- The Fatimids rose 8.0 ±3.5 with the re-priced matters: read a trace before tuning anything.
- A matter's gold price follows gross income; the bar shows net income. Say so on the answer's
  detail tap.
- Three rising answers change no end state at 40 seeds (round 22): rare, not inert by design.
- Castile did not move with wariness; Sicily's patronage cost and Byzantium's kin answer are not
  traced yet.
- The matters' own lines (`src/data/matters.text.js`) have not had the prose pass.

## Recently done

- 2026-12-15: matters spread over the century and the one-answer matters re-costed (Castile
  items a and b); the portrait set for everyone; each side's losses in a battle report; regiment
  losses by matchup.
- 2026-12-14: levels built (dials, the per-level fit, the picker's words); the era picker;
  `gate:best`; the author's six answers in the SPEC.
- 2026-12-12: round 22's whole gate (72,000 runs); the last-slot fix; the cuts refitted (round
  23); the draft frames, levels and works.
- 2026-12-10: good play wary of the border; night maps in each house's colour; a sitter on
  matters; rounds 1 to 16 archived; the SPEC's Rejected table.

## Branches

- `ccr-b8901e1a-bbp9z2` (the capture branch, another session) is merging rounds 22, 23 and the
  slot fix; levels follow. The refit and the whole gate run on the merge.
- `ccr-1cf0cb85` (2026-12-01) is stale and left unmerged on purpose.
