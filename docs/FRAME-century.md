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

## What the author decided (2026-12-05)

Offered "carry on until something new" (A1 below), the author: "I'm not sold on it. How do
things like buildings, development, walls, and troops get purchased then? Maybe an auto button
to skip 2 turns so players can use it to speed through some money saving/build up turns or
something. I don't want the game to feel skipped." On letting matters lapse while waiting: "No."
On pact offers staying cards: "Yes they should".

He was right about buying. The 43% above counted turns on which nothing *arrived*; it did not
ask whether the player had anything to do. Measured on the same 12 centuries (`tools/_buys.mjs`,
scratch): on **660 of those 779 turns (85%) good play built, raised walls, recruited, sent a
venture, married, studied or moved an army**. Carrying on would have skipped the buying, not
empty turns. A1 and A2 are dropped.

## A. Wait a year (built)

A second button beside "End the season": **Wait a year**. This season ends with whatever is
planned on it, as "End" does; the next season is then played with **no new orders** (the tax
stays as set; council tasks, buildings rising, research and armies' standing orders go on as on
any turn ended without changes), so the treasury grows. It is the player's choice to save up,
never the game's.

The second season is played only if `view().attention` is empty after the first: no card
waiting, no matter decided that season, no war begun, no land of yours besieged or held. If any
is there, the wait stops after one season and says why. A matter that arrives during the waited
season is not decided: it waits in the tray for the player, as on any turn. A matter left
unanswered when the button is pressed falls due next season, so the button says the wait will
stop after this season.

Measured (`tools/quiet.mjs`, 12 centuries of good play, **1,790 turns**): pressed on any turn, a
wait plays its second season on **67.2% ±1.1**; it stops at a card on 22.1%, a war begun on 7.4%,
land threatened on 7.4%, a matter on 0.1% (the bot answers its matters before ending a turn).
So a player saving up spends about two turns' tapping for three seasons in two.

Rejected: A1, carrying on up to ten turns until something new arrives (it skips buying); A2,
matters taking their marked answer while carrying on (the author: "No"); moving pact offers off
the cards (the author: they stay cards). Kept as the fallback if a century is still too long
after the playtest: A3, yearly turns (DESIGN §11), a large change and a full re-tune.

## B. A stop opens on what stopped it (built)

When a wait stops, the report says why ("War with the Hammadids has begun", "Syracuse is under
siege", the matter's title), and its button, "See to it", opens on it: the court for a matter,
the War tab for a war, the map with the province chosen for land; a card opens itself.

## C. The realm sheet (built)

The grip sheet is now **The realm**, reached the same way (tap the grip bar):
- provinces sorted nearest to rising first, each with loyalty and where it is heading, the chance
  it rises this half-year and where that is heading, wealth, walls, buildings against slots and
  any rising, its weight on authority and why;
- vassals, with their loyalty against the lines where they march to defend (40) and to attack
  (50) with you, and where they may break away (under 25), with the chance;
- trading posts against the most you can keep, and the order you patronise.

Every number is from the engine (`grip()` gained the fields and the lines); the sheet computes
nothing.

## D. A record of the century (built)

The menu shows **This game so far**: seasons ended by hand, seasons passed waiting, waits and
what stopped them early, and sittings (a sitting begins when a season is ended more than an
hour after the last). It is kept on the device beside the save (`middlesea.tally`), not in the
game's state, so no rule or number moves.

### Options first offered (2026-12-04), kept for the record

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

Proposed 2026-12-04. Revised and built 2026-12-05 at the author's word: A became "Wait a year",
B, C and D as proposed. The table above was written for A1; for what was built, the checks are:
the golden centuries and `test/verbs.test.js` unchanged; `test/wait.test.js` (a waited season
never had a card or a due matter waiting, and no matter left the tray unanswered in it);
`tools/quiet.mjs` (67.2% ±1.1 of waits play both seasons, 1,790 turns); the phone smoke. The
century in three or four sittings is the author's to measure, with D's tally.

Measured 2026-12-05 (FRAME-PLAYTEST1): the author's first century took about 30 minutes in one
sitting ("It took me like 30 mins"), on the build before "Wait a year". The length problem
this frame was written for did not exist; its parts stay as conveniences.
