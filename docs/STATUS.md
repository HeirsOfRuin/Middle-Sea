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
  15,200 runs): gate:best 13.9 ±0.9% pooled, every house 11.5 to 15.5 (1,600 runs). With battle
  losses merged: 14.3 ±0.9 (paired +0.3 ±1.0 ~; Sicily 9.0 ±2.0, Rum 22.0 ±2.9, +7.5 ±3.2). With
  the matters spread and re-priced merged too: 14.9 ±0.9 (paired +0.6 ±1.2 ~; Sicily 9.5 ±2.1, Rum 18.5 ±2.7). All of it goes into the default
  branch (the author, 2026-12-15); the whole gate runs there next, for capture, the refit,
  levels, losses and matters together. Refit again only if it puts a house outside 10 to 35.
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

- Capture (R22c): strategic play ahead of wide past the noise on 4 of 8 houses (6 without);
  Castile and Rum fall below, Jerusalem loses 7.5 ±3.7 points. The author: re-read on the merged
  engine's whole gate; a one-house capture rule only if Castile and Rum are still below there.
- The ransom is almost never paid whole (0.6 a run against 8.4 by instalments). Kept at 10
  half-years by the author; flag it again if held rulers stall games in playtests.
- The fit floors each harder level's cut at the level below's (`sim/hardlib.js`); with the rival
  dials Byzantium, Sicily and the Fatimids take one cut at all three levels, and Byzantium's
  harder levels win 3.0 and 0.5 against aims of 7.5 and 3.8 (round 24). A floor on the win
  would fix it; it moves numbers, so it waits for the author.
- The Fatimids rose 8.0 ±3.5 with the re-priced matters (on round 23's cuts): read a trace
  before tuning anything.
- A matter's gold price follows gross income; the bar shows net income. Say so on the answer's
  detail tap.
- Three rising answers change no end state at 40 seeds (round 22, R23c): rare, not inert by design.
- Castile did not move with wariness; Sicily's patronage cost and Byzantium's kin answer are not
  traced yet.
- The matters' own lines (`src/data/matters.text.js`) have not had the prose pass.

## Recently done

- 2026-12-15: capture merged with rounds 22 and 23, levels, battle losses and the spread matters
  (a ransom is not priced again); gate:check R23c; the cuts refitted (round 24). On the default
  branch: matters spread and re-costed (Castile items a and b), portraits for all, battle losses.
- 2026-12-14: levels built; the era picker; `gate:best`; the author's six answers in the SPEC.
- 2026-12-12: round 22's whole gate (72,000 runs); the last-slot fix; round 23's cuts.

## Branches

- `ccr-b8901e1a-bbp9z2` (the capture branch) is merged into the default branch (2026-12-15);
  the whole gate runs on the default branch.
- `ccr-1cf0cb85` (2026-12-01) is stale and left unmerged on purpose.
