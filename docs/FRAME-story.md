# Frame: story in the campaign (draft, not approved)

The author, 2026-12-10: "Go ahead, all start adding the framework of what "story" in the
campaign looks like".

DESIGN §10 puts it in Phase 4, the vertical slice: "One house at full depth: its events (a deck
that never repeats, Divine Mismanagement's), its era goals, the tutorial as predicates". Exit:
"The author wants to play the next ruler." This frame says what those events are, how they sit
on the engine that exists, and how they are measured. Nothing here is built.

## 1. What exists now

| Piece | What it is | What it is not |
|---|---|---|
| Matters at court | 27 kinds (debt, unrest, a claimant, a sect, a feud, a relic...), 2 a half-year, 114 authored opening lines, none shown twice in a run (`src/data/matters.text.js`, `s.spent.matters`) | Every house draws from the same 27. A line is one sentence of colour on a mechanical choice |
| Chains | Four answers set up a later matter: tolerate → sect, shelter → claimant, take the loan → creditors, deny → pretender (`r.chains`) | One step deep. No chain is about a person the player has met before |
| Cards | Succession, revolt, crown, holy war, ally's call, demand, summons, peace terms | Systemic, the same for every house |
| Objectives | Each house picks three of about seven aims of 1100, each with an "In history:" line | Scored only at the end; nothing in play marks progress toward one or reacts to it |
| The chronicle | Each reign, dated, with its map at the ruler's death and its main events | A list. It does not say what kind of reign it was |
| Names | Your family is named; a rival's ruler is "ruler of Aragon, 27" | No rival is a person you can come to hate |

So the game has **plot** (wars, deaths, partitions happen and change things) but no **story**:
nothing tells you this is Sicily's century rather than Hungary's, no one recurs, and a reign does
not end with a sense of what it was or what it leaves the next ruler.

## 2. The design rule

**Every story beat is a decision in the game's own terms, with three roads that each move a
number the gate measures; the words come from the state, never the state from the words.** A
beat that only colours is cut. The same rule for the player and the rivals: a rival Sicily meets
its moments too, answered by its temper.

## 3. What a story is made of: four layers

| Layer | What the player sees | Built on | New work |
|---|---|---|---|
| **1. Moments of the house** | 6 to 10 a century for the slice house: the hinge points of its history, each a card with three roads, the history's road one of them | The card system; predicates on the state | The moments, written and checked; a predicate per moment |
| **2. Threads** | A person or place that comes back 2 to 4 times: the claimant you sheltered returns with an army; the bishop you endowed asks for his reward | The chains (`r.chains`), deepened and given a person | Chains that carry a named person and end in one of three ways |
| **3. The reign as a chapter** | Each reign ends with a title earned from what it did ("the Builder", "the Unlucky") and a short page in the chronicle | The chronicle | Epithets worked out from the reign's record; three lines of prose from the state |
| **4. The inheritance** | The new ruler's first card: what is left unfinished (a feud, a debt, a promise, a thread) and one road to pick up first | The crown card | One card, drawn from the open threads |

Layer 4 is aimed straight at the exit: a reign that hands its heir an unfinished thread is the
reason to want to play the next ruler.

## 4. Options

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| A. The chronicle only | Story is what happened, retold well: epithets, chapter pages, nothing authored | Small: layer 3 | Not enough. The author's three centuries were plot without a house's voice |
| **B. Moments, threads, chapters, the inheritance** | All four layers for one house (the slice), then every house in Phase 5 | A house's moments are about 8 cards, each checked in `HISTORY.md` and measured; threads are engine work in `matters.js` | **Recommended.** Every piece is a decision measured like the matters |
| C. Written chapters (the narrative kit's scenes) | A reign plays as scenes in prose between turns, as Traveler does | Large; breaks "screens compute nothing" and the one rule for rivals; the kit is built for scene games | No. It makes a second game beside the strategy game |

## 5. The rules for a moment

- **A window and a predicate, not a date.** A moment fires when the state allows it (the realm
  exists, the place is held or bordered, the rival still stands), inside a window of years. If
  the history has gone elsewhere, the moment does not fire, or fires in the shape the state
  allows. It never forces the history back.
- **Three roads, none the right one.** One is what happened. None is a refusal or flavour. Each
  is best on some seeds (measured, section 7). The history's road is not marked until answered.
- **"In history:" after the answer**, one line behind a tap, from `HISTORY.md` marked checked.
  An unchecked fact is not shown as fact.
- **Real people only as they were in 1100.** A moment speaks of houses and offices ("the duke of
  Apulia"), and names a person only if the state holds them (Roger II named if he reigns).
- **Once a run**, from the deck: a moment's id is spent when it fires.
- **Under 70 words before a tap**: the question and three roads. The rest is behind the tap.
- **Rivals meet their moments** and answer by their temper (`policy.js`), so the gate measures
  the same game the player plays, and the chronicle can say what Sicily did when it is a rival.

## 6. Worked example: Sicily, "Apulia without an heir"

From memory, **unchecked** (`HISTORY.md` line 133 has Apulia 1127 and the crown 1130 as
unchecked): Duke William of Apulia died childless in 1127; Roger II claimed the duchy, the pope
opposed him, and Roger was invested duke in 1128. The numbers below are proposals, not measured.

- **Window** 1115 to 1140. **Predicate:** Apulia is a realm, not yours or bound to you; its
  ruler dies (the engine's own death roll); its heir is a child or there is none; Sicily
  borders it or holds Calabria.
- **Card:** "The duke of Apulia is dead, and his barons are choosing. Your claim is the nearest
  blood." Three roads:
  1. **Sail to Salerno and take it.** A war on Apulia with the claim (no rest penalty between
     wars), but the papacy's regard falls and a holy-war call from Rome skips you for 20 years.
  2. **Buy the barons.** 150 gold now; a chain matter in 2 to 4 years: Apulia bound as a vassal on
     a roll your influence decides, or the gold is lost and a baron sets up as a claimant.
  3. **Recognise the new duke.** A pact with Apulia and a marriage offered; trade from Apulia's
     ports; the objective "Unite the Hauteville lands" cannot be met by arms for 10 years.
- **In history:** "Roger II sailed to Salerno in 1127 and was invested as duke of Apulia in
  1128, over the pope's objection." (Shown only once checked.)
- **Thread it opens:** road 2's claimant baron (layer 2), with a name from the culture's list,
  who comes back.
- **What the chronicle says** of that reign if Apulia was bound: the epithet is earned from the
  land gained, and the chapter's first line names the year Apulia came under Palermo.

## 7. What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| Each moment fires often enough to matter | Firing rate over 200 seeds of the slice house | Every moment in at least 25% of strategic runs; none in 100% unless its window is certain |
| No road is the answer | Each road forced in turn, as `sim/matters.js` forces the matters' answers (KILLGATE R5, in the archive) | Each road best on at least 15% of seeds; none best on more than 70% |
| Moments do not move the house off target | The gate's house table, the slice house with and without moments | Strategic win within the 30% target band; the author's rule holds |
| Nothing repeats | A run of 200 seeds, every spent id | Zero repeats (as the matters' deck) |
| The inheritance has something to hand on | Reigns that end with an open thread | At least 60% of successions |
| The words stay short | The smoke's word count on the moment card | Under 70 before a tap |
| The exit | The author plays the slice house | "The author wants to play the next ruler" |

## 8. Questions for the author (the default if unanswered)

1. **Which house is the slice?** Default: **Sicily**. It is the tutorial start (Phase 4 builds
   the tutorial too), its century has clear hinge points (Apulia, the crown, Africa, the raid on
   Greece) and its starting family is already checked (`HISTORY.md` lines 30 to 32).
   Alternatives: León and Castile (the author has played it), Byzantium (the richest history).
2. **Is the history's road shown after the answer?** Default: yes, one "In history:" line behind
   a tap, as the objectives do.
3. **Do rivals' rulers get names?** Default: **yes**, generated from the culture lists that
   already exist. A thread needs a person; "ruler of Aragon, 27" cannot be an enemy you remember.
   Cost: a save version (10), its migration and fixture.
4. **How many moments a century?** Default: 6 to 10 for the slice house, then the same for each
   house in Phase 5.
5. **Do the matters' 27 kinds stay shared?** Default: yes; a house's own voice comes from its
   moments and threads, not from rewriting the shared matters.

## 9. Order of work if approved

1. Names for rival rulers (save 10), and threads carrying a person: engine, measured with
   gate:check, the golden set re-hashed on purpose.
2. The reign as a chapter and the inheritance card: presentation and one card, measured on the
   share of successions with something to hand on.
3. Sicily's moments: the list put to the author first, each checked in `HISTORY.md`, then
   written, then measured as above.
4. The tutorial as predicates on the same machinery (a moment that teaches is a moment).

## Status

Draft, 2026-12-10. Waiting on the author's answers to section 8.

**Taken with its defaults, 2026-12-18** (the author: "No keep going! Follow the phase plans";
SPEC). Step 1, first part, built: rivals' rulers have names (`world.js nameRival`). A ruler of the
era's start is named only where the family is checked; every ruler crowned in play, by an heir,
a kinsman or a new realm's founding, is named from the culture's list on a stream of its own. No
end state moves (the golden set with the names taken out: 12 of 12 as recorded); the save stays
at version 9. Next: threads carrying a person (step 1's second part), which moves numbers and is
measured with gate:best.
