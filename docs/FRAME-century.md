# Frame: a century in three or four sittings

The author, 2026-12-04, choosing the next design round: "Century readiness". Phase 2's exit
(DESIGN §10) is "the author plays a century on a phone and says what is wrong". DESIGN §11 set the
budget: "A century is 200 turns. At two minutes a turn that is nearly seven hours ... keep a
century to three or four sessions. Phase 2's playtest measures it. If it is too long, the fix is
yearly turns with the summer inside them, not fewer decisions."

## The problem with what exists

Every turn is played by hand: open the court, end the season, read the report. Nothing tells a
turn that asks something apart from one that asks nothing.

Measured (`tools/_quiet.mjs`, scratch): good play through the player's own verbs, 12 centuries
(6 houses × 2 seeds), **1,802 player turns** (150 a run; some houses fall before 1200). On each
turn, what would need the player:

| Before the turn ends | Turns | Share |
|---|---|---|
| A card waits (it cannot be skipped: "no decisions without the player") | 395 | 22% |
| A matter arrives (it waits one turn, then its marked answer is taken) | 618 | 34% |
| A war begins | 187 | 10% |
| A province of yours is besieged or taken | 133 | 7% |
| **Any of these** | **1,023** | **57%** |
| At war, nothing new and no land under threat | 184 | 10% |

So **43% of turns ask nothing**. They come in short stretches: mean 2.1 turns, longest 14. The
matters are the main reason: in peace one arrives on most turns (17 of 29 in the example below).
Of the 395 cards, 153 were offers of a pact or an alliance (12.8 a century), the commonest kind.

The realm screen of DESIGN §5 (provinces by loyalty and the cost of holding them, vassals, posts,
patronage) was never built as a screen. The grip sheet (tap the grip bar) already lists each
province's weight on authority, why, and its loyalty. It lacks wealth, walls and buildings, it is
not sorted by danger, and it says little of vassals.

## The design rule

The game never decides for the player: whatever stops the year today still stops it. Carrying on
skips only turns that ask nothing, and every skipped turn is in the report.

## Options

### A. How far carrying on goes

| Option | What it does | Quiet turns skipped | Cost | Recommendation |
|---|---|---|---|---|
| **A1. Stop at anything new** | "Carry on" plays turns on your standing orders and stops at a card, a matter arriving, a war beginning, or your land besieged or taken. At most ten turns (five years) at a time | **43%** of turns; mean stretch 2.1 | Small: the engine names why a turn needs you (`view().attention`); the screen loops `advance` while it is empty. No rule changes, no number moves | **Recommended** |
| A2. Let matters lapse | As A1, but a matter takes its marked answer while you carry on, listed in the report | **65%** of turns; mean stretch 3.3, longest 29 | As A1. It makes many small decisions for you, which goes against "a turn is never a couple of buttons and next" | Not recommended |
| A3. Yearly turns | Fold the summer into the winter: 100 turns a century | Half the turns, and every decision kept | Large: every rule that runs by the half-year changes; the whole gate is re-run and re-tuned | Only if A1 is still too long after the playtest (DESIGN §11's fallback) |

### B. Making a stop fast

When carrying on stops, the screen opens on what stopped it: the card, the matter (in the tray,
with its answers), the war, or the province under siege. One tap answers, one tap carries on.
Today a stop lands on the map and the player looks for what changed.

### C. The realm sheet

The grip sheet becomes **The realm**, reached the same way (the grip bar; no new tab, since seven
already fill a phone's width):
- provinces sorted by how near each is to rising (loyalty against the line where it rises), each
  with wealth, walls, buildings, its weight on authority and why;
- vassals with their loyalty against the line under which they will not march, and the line where
  they break away;
- trading posts and their influence, and the order you patronise.

Every number comes from the engine (`grip`, `province`); the sheet computes nothing.

### D. A record of the century

The menu keeps a tally for the author's century report: turns played by hand and carried, stops
by reason, and sittings (a sitting starts when the game is opened after an hour away). It is kept
beside the save on the device, not in the game's state, so no rule or number moves.

### Not proposed

Moving pact offers off the cards into the Houses tab, where they would wait a year like a matter,
would skip a little more (70% of turns with A2). It would let an offer lapse without the player.
That is worth asking only if the playtest finds the offers tiresome.

## Worked example

Sicily, good play, seed 15939 (from the measurement). From winter 1103 to summer 1117, 29 turns
pass with no card, no war and no land threatened. Gold runs between 18 and 82; authority holds
near 49 against a load falling from 31 to 25. Matters arrive on 17 of the 29 turns, among them a bishop's
see, the clergy, merchants, a loan, a relic, a threat, a raid, a feast, a feud, scholars, a famine,
a refugee.

- **Today:** 29 turns, each opened and ended by hand.
- **A1:** 17 stops, one on each turn a matter arrives, each opening on that matter. The 12 turns
  between them pass in the report. In summer 1117 the Hammadids make war, and carrying on stops on
  the war.
- **A2:** one stop, at the war. The 17 matters take their marked answers unseen.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| Carrying on changes no number | the golden centuries and `test/verbs.test.js`: carrying on is `advance` repeated | unchanged hashes |
| It never skips a turn that asks something | a test drives a century with "carry on" and checks each skipped turn had no card, no matter arriving, no new war and no land threatened | none |
| It skips about 40% of turns | `tools/quiet.mjs` (the scratch, made an instrument) over 12 centuries | 35% or more |
| A century fits in three or four sittings | the author's century, with D's tally | the author's word |
| The realm sheet shows what the grip sheet showed, and more | smoke screenshots at 390 px | the author's look |

## Status

Proposed, 2026-12-04. Waits for the author's approval.
