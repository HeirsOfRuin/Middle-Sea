# Frame: Justinian and the Sasanians, 527 to 628 (DRAFT for the author, 2026-12-31)

The author, 2026-12-31: "start the basic framework for the other 2 eras". What that covers is
built (Status, below). Everything under "What the era is about" is a proposal: none of it is
built, and none will be without your word. It is not playable from the title.

## What the era is about

Two great powers face each other across Mesopotamia, and the west that Rome lost is held by
kings who rule Romans without being Roman. In 1100 the danger is a rival your own size; here it is
**being great**: the land you win costs more to hold than it pays.

| Mechanic | What it does | Reuses |
|---|---|---|
| **The two thrones** | Rome and Persia keep a standing frontier: a peace is bought by the year, and breaking it is a choice with a price. Small neighbours (Lazica, the Arab kings) lean to one or the other | pacts, tribute, bound realms |
| **Reconquest** | Rome has a claim on every province that was Roman. Taking it is cheap; the Romans there welcome you once, then learn the tax | claims, loyalty |
| **The council's quarrel** | Chalcedonian, Miaphysite and Arian: a ruler enforces one church, or lets them be. It decides Egypt, Syria and Italy | faith, the see and heresy matters |
| **The plague of 541** | one great wave from Egypt, into whatever you have overstretched | the Pestilence's rules, one origin and later start |

## Options for the first slice

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| A. The two thrones and reconquest | The spine: Rome and Persia as playable opposites | One frame; no new kind of number | **Yes, first** |
| B. The council's quarrel first | The most unlike 1100 | A new choice for every ruler, and the most history to get right | Second |
| C. The plague first | Already built for 1347 | Small | Last: 1347 owns the plague; here it should be one blow |

## Worked example

Winter 532. You are Justinian. Persia offers a peace with no end date, for gold paid now. Pay, and
the eastern army is free to sail for Africa: the Vandals fall in a year or two, and the treasury is
empty with Italy next. Refuse, and you hold the east at strength while the west stays lost.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| Reconquest is a bargain, not a gift | the retaken land's cost against its income, over 200 seeds | holding everything Rome once held wins less often than holding part of it |
| Persia is Rome's equal | gate:best, 200 seeds each | both between 10% and 35% |
| The small houses live | the share of centuries survived | at least 40% for the Goths, the Vandals and the Franks |

## What it still needs before it can be played

1. **A cut for the empire's size.** Rome starts with 43 of the 199 provinces; the greatest realm of 1100
   starts with 15. Legacy measures a house against its own start, which helps; authority was tuned
   on realms a third this size. This is the era's first open fault.
2. Its own map: Nisibis and Dara, Himyar and Axum, Ravenna apart from Venice have no province.
3. Its own research tree, buildings and trade routes. 1100's are switched off here, not adapted.
4. Portraits, the look of its map, a guide; the history checked (HISTORY §16). Balance: nothing is fitted.

## Questions, each with a default

1. **Where it ends.** Default: 628, when the last war of Rome and Persia ended: 101 years.
2. **Which is built first,** this or 323 BCE? Default: 323 BCE. Its mechanic is the fresh one; this
   era shares its plague and its emperors with eras you already have.

## Status

Built 2026-12-31, the framework only: `src/data/era527.js` lays the world on 1100's 199 provinces:
48 realms, five houses with their rulers (Justinian, Kavad, Athalaric under his mother's regency,
Hilderic, Theuderic of Reims), the Ghassanids bound to Rome and the Lakhmids to Persia, five
churches and faiths, new peoples' names and troop names, aims. Holy war, the military orders, and
1100's research and buildings are off. `test/era-early.test.js`: every house opens, plays, saves and
loads; a century runs to its end; 1100 ends byte-identical afterwards.
