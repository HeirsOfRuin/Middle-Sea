# Status (2026-12-16)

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
  standard aims at 15% for the bot, no house under 10%. **Refitted on the whole merge** (round
  25, the author 2026-12-15: capture, levels, battle losses and the re-priced matters together;
  15,000 runs): gate:best **15.9 ±0.9%** pooled, every house 10.5 (Castile) to 19.0 (Rum)
  (1,600 runs; KILLGATE R25). It is on the default branch, and **the whole gate runs on it now**
  (started 2026-12-16, about a day). Refit again only if the whole gate puts a house outside
  10 to 35.
- **Binding from own land** (2026-12-16, Castile item d) is on the default branch after round 25.
  The whole gate started on `02030c2`, before it. Measured on the round 24 merge (gate:best,
  1,600 runs, paired with 615f441): −0.5 ±1.0 ~, no house moved by 2 SE. Re-measured on round 25
  in the commit after this one.
- **The title is the era picker**: 1100 opens; 1347 says coming soon; two more are in development.
- **The second era** (the Pestilence, `FRAME-era2.md`): the seam after Phase 3, the era after
  Phase 4.

## Testing (the author, 2026-12-14)

After each change: `npm run check` and `npm run gate:best` (strategic play, 8 houses, 200 seeds,
1,600 runs, about an hour; `--vs=<hash>` pairs it against an earlier cache). The whole gate and
gate:check only at the end of a phase, never on an unmerged branch.

## The author's Castile century (2026-12-14)

a and b (matters spread and re-priced) and d's far vassals (binding from own land) are built;
c (pacing) is proposed in `FRAME-threat.md`; d's late gold waits on `FRAME-works.md`.

## Waiting on the author

- `FRAME-threat.md` (draft): a quiet two years for every house; a league against the great;
  three questions at its end.
- `FRAME-works.md` (draft): late gold buys designs and great works that count in Legacy.
- `FRAME-story.md`: what a story in the campaign is, and which house is the slice.
- Fourteen founded thrones never win in round 21: keep the spread or refit them.

## Open faults

- Capture (R22c): strategic play ahead of wide past the noise on 4 of 8 houses (6 without);
  Castile and Rum fall below, Jerusalem loses 7.5 ±3.7 points. The author: re-read on the merged
  engine's whole gate; a one-house capture rule only if Castile and Rum are still below there.
- The ransom is almost never paid whole (0.6 a run against 8.4 by instalments). Kept at 10
  half-years by the author; flag it again if held rulers stall games in playtests.
- The fit floors each harder level's cut at the level below's (`sim/hardlib.js`). In round 25
  Byzantium and Castile take one cut at all three levels: Byzantium's harder levels win 3.0 and
  0.5 against aims of 7.5 and 3.8, Sicily's hardest 0.0 against 3.8. A floor on the win would
  fix it; it moves numbers, so it waits for the author.
- The Fatimids rose 8.0 ±3.5 with the re-priced matters (on round 23's cuts), and came back to
  18.0 (−4.5 ±3.2) with binding from own land: read the whole gate before tracing it.
- A matter's gold price follows gross income; the bar shows net income. Say so on the answer's
  detail tap.
- Three rising answers change no end state at 40 seeds (round 22, R23c): rare, not inert by design.
- Castile did not move with wariness; Sicily's patronage cost and Byzantium's kin answer are not
  traced yet.
- The matters' own lines (`src/data/matters.text.js`) have not had the prose pass.

## Recently done

- 2026-12-16: binding reaches from the realm's own land only (Castile item d); `FRAME-threat`
  drafted (Castile item c).
- 2026-12-16: the cuts refitted on the whole merge (round 25); the whole gate started.
- 2026-12-15: capture merged with rounds 22 and 23, levels, battle losses and the spread matters
  (a ransom is not priced again); gate:check R23c; the cuts refitted (round 24). On the default
  branch: matters spread and re-costed (Castile items a and b), portraits for all, battle losses.
- 2026-12-14: levels built; the era picker; `gate:best`; the author's six answers in the SPEC.

## Branches

- `ccr-b8901e1a-bbp9z2` (the capture branch) is merged into the default branch (2026-12-15);
  the whole gate runs on the default branch.
- `ccr-1cf0cb85` (2026-12-01) is stale and left unmerged on purpose.
