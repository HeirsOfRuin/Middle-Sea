# Status (2027-01-02)

Read this first in a new session, then `SPEC.md`. Every commit updates it. Keep it under a page:
what is done goes into the frame or the KILLGATE round that did it, not here.

## Stage

- **Phase 3 is closed for the 1100 era** (the author, 2026-12-14: look sheets approved, light and
  dark), its measurement finished 2026-12-18 (KILLGATE R30): gate:check on `43a6fdf` 92 of 97
  parts live (five rare cards flagged, 3 of 40 seeds each), Castile refitted alone, and gate:best
  puts **every house of 1100 in band**: 14.5 (Castile) to 20.5 (Hungary), pooled 17.4 ±0.9
  (1,600 runs). Read again at the tip with Sicily's moments in (R32): 16.8 ±0.9, every house
  12.5 (Byzantium) to 20.0, no paired change past two standard errors.
- **Capture in battle** (`FRAME-captive.md`) is merged with rounds 22 and 23 and now with levels
  (2026-12-15, this branch). Measured alone on the round 21 engine (`KILLGATE.md` R22c, 70,400
  runs): good play −0.9 ±1.3 ~ pooled. gate:check on the merge before levels (R23c): 90 of 93
  parts live, the three rare rising answers flagged.
- **Strongholds are built** (`FRAME-strongholds.md`, 2026-12-29): garrisons, keeps that shield their
  neighbours, starve or storm, armies split and joined by hand, the war clock, smaller late armies.
  **Both eras' standard is fitted on them** and read again after two war fixes (KILLGATE R41, R42;
  gate:best 1,600 runs an era). With the three houses' moments in (R43): 1100 pooled **14.9 ±0.9%**,
  every house 11.5 (Sicily) to 18.5 (Jerusalem, refitted alone); 1347 **16.6 ±0.9%**, 11.5 (Byzantium) to 19.0. **The harder
  levels are fitted on the same code** (R44): hard and very hard within two standard errors of 7.5 and
  3.8% for every house of both eras. Every other win rate below is from before this.
- **Phase 4** (the vertical slice) has begun. The portrait set is approved and drawn for every
  sitter (2026-12-15). **FRAME-story is followed with its defaults** (the author, 2026-12-18:
  "keep going! Follow the phase plans"; SPEC): Sicily is the slice. Built: rivals' rulers by
  name; threads that carry a named person; the reign's epithet and line in the chronicle (no end
  state moves); **Sicily's nine moments** and **a thread's third beat** (the author: "Yes, yes";
  KILLGATE R31, R35: all nine moments pass) and **the inheritance card** (R36: 78% of
  successions hand something on; gate:best 16.8 ±0.9%, −0.1 ±1.1 ~). FRAME-story §10 is built;
  its exit is the author playing Sicily ("wants to play the next ruler"). Battles now give each side's losses, and a regiment's share of its side's
  loss follows how it met the enemy (`army.js lossOf`; SPEC 2026-12-15).
- **Levels** (`FRAME-levels.md`, approved 2026-12-14) are built: each level makes the rivals play
  better (a share turned to strategic play), fight harder against the player only, and earn more;
  standard aims at 15% for the bot, no house under 10%. **Refitted on the whole merge** (round
  25, the author 2026-12-15: capture, levels, battle losses and the re-priced matters together;
  15,000 runs): gate:best **15.9 ±0.9%** pooled, every house 10.5 (Castile) to 19.0 (Rum)
  (1,600 runs; KILLGATE R25). **The whole gate on the default branch's tip** (`80af409`,
  with binding from own land, +0.8 ±1.1 ~ on gate:best; KILLGATE R29, 73,600 runs): strategic 16.7 ±0.9% pooled; seven
  houses 15.5 to 20.5, Castile 8.5 ±2.0, under the floor (refitted since: R30). The author's rule holds (over
  wide play on 5 of 8; Castile and Rum now past the noise, so no one-house capture rule); the
  core holds (+15.9 with authority, +2.1 without); ransom does not stall games.
- **The second era, 1347 to 1453, is playable as a first pass** (the author, 2026-12-16: "the new
  era is playtest-able"). Eight houses (Hungary, France, England, Aragon, Lithuania, the Mamluks,
  the Ottomans, Byzantium); Castile and Serbia are rivals. The plague in waves with four matters;
  its own map of twenty more provinces in a portolan look; its own research tree, buildings,
  trade routes and troop names; the free companies from 1360 and the Western Schism from 1378
  (`FRAME-late1347.md`, approved and built). All of it from 2026-12-22 (SPEC).
  **Standard refitted with the Papacy in** (the author: "Go ahead"; KILLGATE R40, 6,000 runs):
  gate:best **14.0 ±0.9%** pooled, 1,600 runs, every house from 11.0 (the Ottomans, Byzantium) to
  19.5 (Hungary), none set by hand. Lithuania still needs a fifth more income than its land (kept, the author,
  2026-12-17). The picker's lozenges are the fit's survival (the author: "base the pips on
  survival"); 1100's picker keeps judgement lozenges (2026-12-19).

## Testing (the author, 2026-12-14)

After each change: `npm run check` and `npm run gate:best` (strategic play, 8 houses, 200 seeds,
1,600 runs, about an hour; `--vs=<hash>` pairs it against an earlier cache). The whole gate and
gate:check only at the end of a phase, never on an unmerged branch.

## The author's Castile century (2026-12-14)

a and b (matters spread and re-priced) and d's far vassals (binding from own land) are built;
c (pacing) is proposed in `FRAME-threat.md`; d's late gold waits on `FRAME-works.md`.

## Waiting on the author

- **No launch yet** (2026-12-31, SPEC). The store page is prepared in `docs/itch/`, not uploaded.
- **527, step 1 is built and passes** (`FRAME-era527.md`, KILLGATE R45): governors hold Rome, 30 or more
  of 43 provinces kept in 83.5 ±2.6% of 200 runs. Next on his word: step 2, the two thrones and
  reconquest. `FRAME-era323.md` is decided in outline; its mechanic still needs a second half. Both
  load in tests only.
- Later, by the author's word (2026-12-18): Byzantium's merchant play 10.5 ±4.0 ahead of good
  play (R29). (Castile's 1100 cut was refitted at his later word: R30.)
- A first play of 1347 (any house; the Mamluks and France last the era most often).
- `FRAME-threat.md` (draft): a quiet two years for every house; a league against the great;
  three questions at its end.
- `FRAME-works.md` (draft): late gold buys designs and great works that count in Legacy.
- Fourteen founded thrones never win in round 21: keep the spread or refit them.

## Open faults

- 527: the safest governor is better than the ablest on 69.5 ±3.3% of seeds (limit 70); read again with
  the Persian frontier. The Visigoths (3% wins) and the Lombards (0%) do not stand up yet (R45).
- 1347: the rivals rarely send envoys to the council (the bot pays only with three times the
  price and 20 over; the price scales with income), so a Pisa ending can still credit no one when
  no one pays (R39). The timing fault behind R37's three is mended.

- The ransom is almost never paid whole (0.55 a run, R29). Kept at 10 half-years by the author;
  it does not stall the bot's games (R29); flag it again if it stalls a playtest.
- Phase 3's page bars, re-measured 2026-12-17 (`FRAME-phase3.md` status): the war page at war is
  322 words against 300 (the battle plans' lines are the choice); the family page 1.8 screens.
- Five rare cards and acts change the end state in 3 of 40 seeds (R30: the three rising answers,
  keeping the law, the family without the church): rare, not inert by design.
- The exile's return almost never comes (R36: 1% of runs even with twenty years to come): few runs
  back an exile and then win his land. Left rare unless the author asks.
- Castile did not move with wariness; Sicily's patronage cost and Byzantium's kin answer are not
  traced yet.

## Recently done

- 2027-01-02: governors in the engine, for 527 only (R45). 1100 and 1347 do not move.
- 2027-01-01: Seleucus playable in 323 BCE, the Visigoths and Lombards in 527 (tests only).
- 2027-01-01: both harder levels fitted in both eras (R44).
- 2026-12-31: "In history" lines checked; notes and credits page; 1347 in the save contract; the
  release kit; the frameworks of 323 BCE and 527 CE. Play in 1100 and 1347 does not move.
- 2026-12-31: six moments each for Byzantium, Jerusalem (1100) and France (1347), all passing (R43).
- 2026-12-29: the Mamluks start with Syria under two viceroys; two war faults mended; the Mamluks,
  England, the Ottomans and Byzantium of 1347 refitted (R42).
- 2026-12-29: an exile put on his throne follows a queen as a king (he kept her sex; display only).
- 2026-12-29: strongholds, garrisons and armies by hand (its frame has the numbers).
- 2026-12-24: five screens made shorter: map lens, succession, banners, Learning, battle plans (SPEC).
- 2026-12-29: the family tree, a page of the Family tab (display and record only).
- 2026-12-23: 1347 standard refitted with the Papacy in the rules (R40).
- 2026-12-23: a polish pass on every page, display only (SPEC).
- 2026-12-23: the council at Pisa sits a year before it may end the Schism (R39).
- 2026-12-23: the Papacy (FRAME-papacy, approved): an elected pope, never annexed or bound,
  exile without land, war on Rome as sacrilege, "Rome in your hands" (R38). The pope drawn as a pope.
- 2026-12-23: 1347 standard refitted on its systems, companies and Schism (R37).
- Earlier: see the KILLGATE rounds (R29 to R36) and the SPEC's table.

## Branches

- `ccr-1cf0cb85` (2026-12-01) is stale and left unmerged on purpose.
