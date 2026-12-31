# Frame: Successors of Alexander, 323 to 223 BCE (DRAFT for the author, 2026-12-31)

The author, 2026-12-31: "start the basic framework for the other 2 eras". What that covers is
built (Status, below). Everything under "What the era is about" is a proposal: none of it is
built, and none will be without your word. It is not playable from the title.

## What the era is about

A king has died with no grown heir and his generals hold his armies. In 1100 a crown is
inherited; here **nobody has one**. Every ruler starts as somebody's officer.

**The core mechanic: legitimacy.** Authority is what your own land thinks of you. Legitimacy is
what everyone else will let you call yourself. It would come from three things, each of which can
be held, lost or taken by another realm:

| Source | What it is | How it moves |
|---|---|---|
| The kings | Philip Arrhidaeus and the infant Alexander, in the regent's keeping at the start | whoever holds them speaks in their name; they can be seized, freed, or die in your keeping |
| The body | Alexander's, on its way home | one realm holds it; Ptolemy took it |
| The name | the right to call yourself king | claimed once, after a great victory; everyone remembers it |

## Options for the mechanic

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| A. Legitimacy as above | One new number, three things to fight over; satraps follow the higher legitimacy at a succession | A frame of its own, about the size of holy war | **Yes** |
| B. The army's loyalty | Troops change sides in battle for pay and name | Touches the battle rules, which are settled | Later, as part of A if it proves thin |
| C. No mechanic, 1100's rules | Nothing new | None | No: it would be 1100 in other clothes |

## Worked example

Winter 322. You are Ptolemy. The regent holds the kings, so your refusal to obey him costs
you authority each year. The body passes through Syria. Take it: your legitimacy rises, his falls,
and he has a claim on you that costs him nothing to press. Leave it: he stays the kings'
man, and his satraps stay his. Either way a war with the regent is coming; the card decides who
the other satraps think is in the right.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| Legitimacy matters | the gate, with it and without | the end state differs on most seeds, and good play gains by weighing it |
| No one way to win | each of the three sources forced in turn | each best on 15% to 70% of seeds |
| Houses are playable | gate:best, 200 seeds a house | each house 10% to 35% |

## What it still needs before it can be played

1. Its own map: Epirus, Caria, Hellespontine Phrygia, Sogdia and Bactria, the Indus have no province.
   (Asia beyond Persis would need the map widened east: a cost to judge first.)
2. Its own research tree, buildings and trade routes. 1100's are switched off here, not adapted.
3. Portraits and dress, the look of its map, a guide, every screen's years written BCE.
4. The history checked (HISTORY §15: most of it is from memory).
5. Balance: nothing is fitted.

## Questions, each with a default

1. **Where it ends.** Default: 223 BCE, a hundred years, as the other eras. The other choice is
   281 BCE, when the last of Alexander's generals died: a tighter story in 84 turns.
2. **Seleucus.** He holds no land in 323 and gets Babylon two years on. Default: he arrives as a
   founder's start ("a lord inside a kingdom", under the regent). Without him, the era
   lacks the man who won most of it.
3. **Rome and Carthage** as playable houses. Neither was a dynasty. Default: rivals only.

## Status

Built 2026-12-31, the framework only: `src/data/era323.js` lays the world on 1100's 199 provinces
(as 1347's first pass was): 73 realms, five houses with their rulers (the regent Perdiccas,
Antipater, Antigonus, Ptolemy, Lysimachus), the satraps bound to the regent, one shared faith
("old gods") with Judea's its own, new peoples' names and troop names, aims. Holy war, the
military orders, 1100's research and buildings, and the court matters that speak of bishops and
relics are off. `test/era-early.test.js`: every house opens, plays, saves and loads; a century
runs to its end; 1100 ends byte-identical afterwards.
