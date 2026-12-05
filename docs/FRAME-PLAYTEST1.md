# Frame: playtest 1, the first century

The author played the playable build (the claude.ai page) on a phone and finished a
century as Hungary, standard difficulty, on 2026-12-05. Save file: `middle-sea-hungary-1200w.txt`
(seed 1973562346, save v7, winter 1200). Not committed: it is the author's.

## The century, read from the save

**A win.** Legacy 2.60 (a win needs 1.1) and rung 5 of 18 (a win needs the top 5): a win by one
rung. All three aims met (take Dalmatia, the crown of Croatia, Serbia in the Hungarian orbit). Not
a great house (top three).

Provinces, authority and load (the save keeps them every half-year, `stats.live`):

| Year | Provinces | Authority | Load | |
|---|---|---|---|---|
| 1100 | 4 | 49 | 8 | Coloman |
| 1112 | 7 | 51 | 37 | Croatia, Apulia, Serbia taken |
| 1132 | 10 | 44 | 65 | Capua and two of Sicily's taken: load half again over authority |
| 1136 | 10 | 67 | 62 | |
| 1140 | 7 | 35 | 33 | Coloman dies at 70: Naples rises to the Papacy, two granted to kin |
| 1160 | 5 | 26 | 18 | Emeric: two wars he did not declare lost to the Papacy; his own on Kiev lost |
| 1176 | 5 | 46 | 18 | thirty-seven years without a province gained |
| 1177 | 5 | 35 | 18 | Sophia succeeds quietly; takes the hoard (the new boon) |
| 1199 | 9 | 73 | 51 | four taken from three realms born in play, two of which had attacked |

Three reigns, three acts: conquest past the load, the succession that paid for it, a long
quiet reign, and a recovery. That is the shape the authority core was built to make (SPEC
round 2: "Authority is the core").

What the player did, against good play on the same world (the bots start from the same
seed; the world drifts apart from the first turn):

| | Author | Strategic bot | Careful | Wide |
|---|---|---|---|---|
| Won | yes, rung 5 | yes, rung 2 | no, fell | no, rung 10 |
| Legacy | 2.60 | 3.30 | 1.08 | 0.78 |
| Provinces start, end, most | 4, 9, 10 | 4, 16, 16 | 4, 0, 6 | 4, 2, 12 |
| Wars declared, won, lost | 10, 10, 1 | 15, 13, 2 | 5, 5, 4 | 13, 10, 2 |
| Battles won, lost | 28, 9 | 22, 10 | 22, 9 | 20, 4 |
| Wealth built, grown | 5, 10 | 11, 9 | 4, 4 | 5, 0 |
| Walls built | 0 | 10 | 2 | 1 |
| Buildings raised, advances | 9, 8 | 5, 8 | 0, 3 | 0, 2 |
| Mercenaries hired (thousands) | 418 | 652 | 218 | 226 |
| Lost to risings | 1 | 0 | 0 | 9 |

The author beat careful and wide play and lost to the strategic bot by three rungs: the
author's rule (strategic beats timid and aggressive) holds for a person too, on one century.
The gap is land (16 against 9) and building: the bot raised 11 levels of wealth and 10 walls,
the author 5 and none, and ended with 159 gold unspent.

Matters: 73 answered by hand, one let lapse (a bastard, 1177). Unrest was garrisoned all 10
times; threats ignored 7 times of 10. Holy wars: called to 3 crusades, paid the tenth each time.
Pacts: 20 made, 4 refused, 2 ended.

## What was said, and what each point is

| The author | Class | Cause | Fix | Regression test |
|---|---|---|---|---|
| "I can't save a code from here or look at the chronicle showcasing my game or anything" | Missing control | After the end every tab showed one line (`render`: `v.ended ? endTab(v)`) | The end, Chronicle, Houses and the menu stay open after the century (c5c4649) | `test/end.test.js`: the ended view carries the summary, chronicle and ledger, a fallen house included |
| "There should be a fanfare and congratulatory screen showing me some stats and my map painted in my victory!" | Design | No end screen was designed | The end screen: painted realm, stats, aims settled, a fanfare and petals for a win (c5c4649) | same; phone screenshots of a win and a fall |

## Swept for siblings

Missing control after the end: the war, court, trade and family tabs act on a living realm and
stay closed after it; nothing else needs reaching. A fallen house (no realm) was checked: its
chronicle and ledger now render, and its map is the realm its last landed ruler left.

## Balance impact

None: no rule or number moved. The century is one run; it says the design reads as meant, not
how often.

## How long it took

The author: "It took me like 30 mins". One sitting, 200 turns: about **nine seconds a turn**.
DESIGN §11 budgeted two minutes a turn (nearly seven hours a century) and feared it was too long;
it is more than ten times shorter. Yearly turns (the fallback) are not needed.

What nine seconds a turn suggests, from the save: 73 matters answered, 10 wars declared, 20
pacts, 5 levels built and no walls over 200 turns. Most turns were read and ended. The middle
reign (Emeric, 1139 to 1177) gained nothing in 37 years. The question for the next playtest is
the reverse of the one Phase 2 was built to ask: not whether a century is too long, but whether
its turns, and its quiet stretches above all, hold enough to decide. Not answered yet: whether
half an hour felt right to the author, and whether the middle dragged.

## Status

Recorded 2026-12-05. Both points fixed and published.
