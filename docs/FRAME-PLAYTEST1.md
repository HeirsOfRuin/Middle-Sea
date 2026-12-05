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

## After the century: the author's notes (2026-12-05)

Asked whether half an hour felt right and whether the middle reign dragged, and then on the
page, the author:

1. "I don't think we need to make wars larger, the breather was nice. Too many wars quickly are
   my problems."
2. "What we should add is more to do with family, a more deliberate diplomacy page (like total
   war). I didn't do much with diplomacy, so it needs to be more."
3. "I feel some of our pages are too full, you have to scroll way down to find what you need,
   like trade posts for an example."
4. "I feel like other kingdoms grow too fast, like by 1150, I am surrounded by giants and am
   unable to grow much unless I time it write, which didn't happen and thus I lost some
   territories."
5. "The title page needs work, it's impossible to read it" (a screenshot: the line under
   Continue).
6. "There is definitely some land that we have greyed out that should be playable. Taking them
   away forces smaller realms to fight their larger neighbors instead of building themselves up.
   We should both increase the number of provinces total, and the current land covered by
   provinces" (screenshots: Ireland, Corsica and the Balearics, Finland and the Baltic, the
   steppe, Arabia and the Sahara hatched).

| The author | Class | Cause | Fix |
|---|---|---|---|
| 1. Too many wars quickly | Design | In the save, 1145 to 1161 (Emeric): six wars in sixteen years, three lost. Two were his own (on the Banat realm r7, 1151; on Kiev, 1155), three were allies' calls he answered (r10 against the Papacy twice, 1145 and 1151; the Fatimids against r21, 1174), one came with a holy war. Only two wars in the whole century were declared on him (1180, 1183). Good play is at war on 47.7% of half-years (60 centuries); each century it declares 7.1 ±0.7 wars, is attacked 4.9 ±0.5 times and answers 5.2 ±0.5 allies' calls | Put to the author |
| 2. Family and diplomacy | Design | The family page is to read, not to act: children cannot be married, taught or given posts; only the ruler weds. Diplomacy is two buttons a house (an alliance, a pact of peace), on a list of every house | Put to the author |
| 3. Pages too full | Design | Measured at 390 px in 1150 (Hungary, good play): the envoys run to **6.8 screens**, the court 4.8 (the council alone 2.5), trade 4.6, with the trading posts after the routes at screen 3.5 | Put to the author |
| 4. Rivals grow too fast | Design | Measured (below): 59 realms in 1100, 41 by 1125, 33 by 1150, 25 by 1200; realms of 8 or more provinces 1.8, then 4.3, 5.0, 5.7. It is the same with the player passive. The rest between wars is not the cause | Put to the author |
| 5. The title page | Bug | The line under a red button was the cards' grey-brown on vermilion; the same on "New game" and "End the season" | White at 90% (5670d48) |
| 6. Greyed-out land | Design | Half the land in the frame (15,331 of 30,209 land tiles) is unclaimed and cannot be taken: the map was drawn so on the author's word of 2026-11-29 that one province should not cover the empty north. Ireland, Corsica, the Balearics, Malta, Finland, the Baltic peoples, Volga Bulgaria, Alania, the Highlands and Arabia were never provinces. 122 provinces; the steppe (Cumania) is one province of 907 tiles, ten times the median | Put to the author |

### Rivals' growth, measured

`tools/_giants.mjs` (scratch), the six houses × 10 seeds, 60 centuries an arm, ±1 SE:

| | 1100 | 1125 | 1150 | 1175 | 1200 |
|---|---|---|---|---|---|
| Realms alive, good play | 59 | 40.8 ±0.6 | 32.7 ±0.8 | 27.0 ±1.0 | 25.5 ±1.1 |
| Realms alive, player passive | 59 | 41.2 ±0.5 | 32.2 ±0.6 | 27.2 ±0.8 | 25.1 ±0.9 |
| Realms of 8+ provinces (good play) | 1.8 | 4.3 | 5.0 | 5.6 | 5.7 |
| The largest realm | 12.3 | 14.1 | 15.3 | 15.3 | 15.3 |
| The player's largest neighbour | 10.2 | 12.2 | 13.2 | 13.5 | 13.2 |

Eighteen realms are gone in the first 25 years, before the player can matter. The largest
stops growing at about 15 (the load caps it); what fills the map is five or six realms of 8 to
15. In 1150 Sicily, Rum, Jerusalem and Hungary have 2.3 to 2.7 neighbours bigger than
themselves. In the author's 1200 the Papacy held 15 provinces and Rum 16.

Not the cause: the rest between wars. With every realm made to wait four years after a peace
(as before 2026-12-02) instead of one, 43.4 ±0.6 realms are alive in 1125 against 41.3 ±0.8,
and 34.6 against 33.3 in 1150 (29 centuries each, player passive): inside twice the noise.

## Status

Recorded 2026-12-05. Both points fixed and published. The notes after the century: the title page fixed (5670d48); the rest put to the author (2026-12-05).
