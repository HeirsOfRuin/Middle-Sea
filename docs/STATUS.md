# Status (2026-12-16)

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
  (−11.9 ±1.3 from 28.3); regiment losses by matchup 14.9 ±0.9 (−1.4 ±1.0); matters re-priced
  16.6 ±0.9 (+1.7 ±1.2); details in the commits.
- **Latest, with binding from own land** (gate:best, 1,600 runs, paired with 573282c1e941, the
  re-priced matters): 16.3 ±0.9% (−0.4 ±1.1); top three 6.6 ±0.6; no house moved by 2 SE, none
  under the floor. Byzantium 14.5, Castile 13.5, Sicily 10.5, Rum 16.5, Jerusalem 16.5, Hungary
  18.5, England 22.0, the Fatimids 18.0. The matters build had Byzantium at 9.5 and the Fatimids
  at 22.5 (+8.0 ±3.5); both came back inside the noise.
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
- **c. Castile's pacing**: proposed in `FRAME-threat.md` (draft): a quiet opening for every
  house, and a league against a realm that towers over its neighbours.
- **d. Late gold**: all 10 provinces at wealth 6, about 1,140 gold to gifts and piety.
  `FRAME-works.md` (draft) is the outlet proposed for the gold. Its vassals from across Europe
  are mended (2026-12-16): binding reaches from the realm's own land only.

## Waiting on the author

- `FRAME-threat.md` (draft): a quiet two years for every house; a league against the great;
  three questions at its end.

- `FRAME-works.md` (draft): late gold buys designs and great works that count in Legacy.
- `FRAME-story.md`: what a story in the campaign is, and which house is the slice.
- Fourteen founded thrones never win in round 21: keep the spread or refit them.

## Open faults

- A matter's gold price follows gross income; the bar shows net income. Say so on the answer's
  detail tap.
- Three rising answers change no end state at 40 seeds (round 22): rare, not inert by design.
- Castile did not move with wariness; Sicily's patronage cost and Byzantium's kin answer are not
  traced yet.
- The matters' own lines (`src/data/matters.text.js`) have not had the prose pass.

## Recently done

- 2026-12-16: binding reaches from the realm's own land only (Castile item d); `FRAME-threat`.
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
