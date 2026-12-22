# Status (2026-12-18)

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
  era is playtest-able"). The title opens it; the plague in waves with four matters. **Eight
  houses, chosen for variety** (the author, 2026-12-16; SPEC): Hungary, France, England, Aragon,
  Lithuania, the Mamluks, the Ottomans, Byzantium; Castile and Serbia are rivals. Each era shows
  its own houses on the title and in the picker, and a 1347 house is shown 1347's aims (both
  showed 1100's).
  Built ahead of Phase 4 on that word (SPEC). Its twenty missing provinces are in, on its own map, and
  it wears its own page, a portolan chart in azure and gold (the author, 2026-12-22; SPEC); its
  and its own research tree, buildings, trade routes and troop names (2026-12-22, the author:
  "build up the other systems needed for the era"; SPEC). gate:best on the map and the systems
  together (KILLGATE R33, 1,600 runs) put four houses out of band: Byzantium 39.5, the Mamluks 2.5
  (Syria's trade cut by mistake, now restored), Aragon 6.5, France 8.0; pooled 19.6 ±1.0. 1347's
  cuts are being refitted on it; the cuts below were fitted before. The free companies and the
  Western Schism are approved and built (`FRAME-late1347.md`, SPEC 2026-12-22); 1347's cuts are
  refitted on all of it next.
  Sized (`KILLGATE.md` R28): gate:best on 1347 **15.1 ±0.9%** pooled (1,600 runs), every house
  10.5 (Aragon) to 23.0 (Byzantium). The fit's own read on other seeds disagrees both ways
  (Aragon 15.5, Byzantium 13.5, 200 runs each); pooled over 400 runs Aragon 13.0 ±1.7 and
  Byzantium 18.3 ±1.9, both near the aim of 15, so neither is refitted (R32). Survival spreads from 93.5 (Mamluks) to 27.5 (Ottomans). Lithuania and the Ottomans
  win only with 26% and 22% more income and levy than their land gives; Lithuania stays (the
  author, 2026-12-17). The picker's lozenges are the fit's survival (the author: "base the pips
  on survival"). 1100's survival is recorded (R30's gate:best) but not shown: its picker keeps
  judgement lozenges and no survival line (the author, 2026-12-19). 1347's harder levels are fitted
  with the floor on the win (`sim/hard.js --era=era1347 --harder`, 13,000 runs, standard kept,
  each chosen cut played): harder 7.5 to 9.0 against an aim of 7.5, hardest 1.5 (Aragon) to 5.5
  (the Mamluks), pooled 3.1 against 3.8, 200 runs a level. 1100's the same way (R32): pooled
  7.3 and 3.0; Byzantium's 8.0 and 3.5 (were 3.0 and 0.5).

## Testing (the author, 2026-12-14)

After each change: `npm run check` and `npm run gate:best` (strategic play, 8 houses, 200 seeds,
1,600 runs, about an hour; `--vs=<hash>` pairs it against an earlier cache). The whole gate and
gate:check only at the end of a phase, never on an unmerged branch.

## The author's Castile century (2026-12-14)

a and b (matters spread and re-priced) and d's far vassals (binding from own land) are built;
c (pacing) is proposed in `FRAME-threat.md`; d's late gold waits on `FRAME-works.md`.

## Waiting on the author

- Later, by the author's word (2026-12-18): Byzantium's merchant play 10.5 ±4.0 ahead of good
  play (R29). (Castile's 1100 cut was refitted at his later word: R30.)
- A first play of 1347 (any house; the Mamluks and France last the era most often).
- `FRAME-threat.md` (draft): a quiet two years for every house; a league against the great;
  three questions at its end.
- `FRAME-works.md` (draft): late gold buys designs and great works that count in Legacy.
- Fourteen founded thrones never win in round 21: keep the spread or refit them.

## Open faults

- The ransom is almost never paid whole (0.55 a run, R29). Kept at 10 half-years by the author;
  it does not stall the bot's games (R29); flag it again if it stalls a playtest.
- Phase 3's page bars, re-measured 2026-12-17 (`FRAME-phase3.md` status): the war page at war is
  322 words against 300 (the battle plans' lines are the choice); the family page 1.8 screens.
- Five rare cards and acts change the end state in 3 of 40 seeds (R30: the three rising answers,
  keeping the law, the family without the church): rare, not inert by design.
- The exile's return almost never comes (R36: 1% of runs even with twenty years to come): few runs
  back an exile and then win his land. Left rare unless the author asks.
- **The Papacy dies in 20 of 24 centuries** and Rome changes hands in 21 (2026-12-22, a scratch
  count): it is an ordinary one-province realm, and its popes marry and pass the see to their sons.
  `FRAME-papacy.md` (draft) proposes sanctity and a defining moment; waits on the author. The
  pope's portrait is fixed (a papal cap, not a crown).
- Castile did not move with wariness; Sicily's patronage cost and Byzantium's kin answer are not
  traced yet.

## Recently done

- 2026-12-22: the inheritance card; the exile's twenty years (R36).
- 2026-12-22: a thread's third beat; two moments widened (R35).
- 2026-12-18: Sicily's moments (R31).
- 2026-12-18: rivals' rulers named; threads carry a person; epithets in the chronicle
  (FRAME-story steps 1 and 2). The matters' lines read for the prose pass (eight made
  faith-neutral). Round 30: gate:check on `43a6fdf`; Castile's 1100 cut refitted alone
  (`sim/hard.js --only=castile`, 1,800 runs; standard 3% to 1%), 14.5 ±2.5 on gate:best.
- 2026-12-18: round 29, the whole gate on `80af409`, merged onto the default branch.
- 2026-12-17: Phase 3's pages re-measured; the family, war and posts pages folded; the matters say how
  gold is asked (gross, not net).

- 2026-12-16: the seam (`era.js`), the world of 1347, the plague and its matters; the title
  opens 1347; both eras in the phone smoke; binding re-measured on round 25. The map's Plague
  lens; the plague matters' lines; 1347's first read (R26) and its standard level sized (R27).
  Castile's 1347 cut set at 33% (R27), then Castile made a rival. 1347's own eight houses
  (R28): Aragon, Lithuania and the Mamluks in, Castile and Serbia rivals; a child ruler starts
  under a regent; the picker and the aims read the chosen era.
- 2026-12-16: binding reaches from the realm's own land only (Castile item d); `FRAME-threat`
  drafted (Castile item c).
- 2026-12-16: the cuts refitted on the whole merge (round 25); the whole gate started.

## Branches

- `ccr-1cf0cb85` (2026-12-01) is stale and left unmerged on purpose.
