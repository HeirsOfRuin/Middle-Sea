# Frame: Phase 3, calibration (draft 2026-12-08, for the author's approval)

The author, after his century as León and Castile (2026-12-06): "It was often surprising when a
ruler died, cause I don't go to the family page much. Same with the realm page. It is too much
reading and little noticable value in the time there." And: "I liked the new war calls, the house
panel is nicer and I like how much easier it is to find what I need in each tab, but I feel like a
new player would get lost in all of the tabs." Both were sent to Phase 3 (SPEC, 2026-12-06).
After his Norway century (2026-12-07): "This one went well."

## 1. Where Phase 2 ended

Phase 2's exit was "the author plays a century on a phone and says what is wrong" (DESIGN §10).
He has played three (Hungary 2026-12-05, León and Castile 2026-12-06, Norway 2026-12-07), and the
last four notes are built (`281898b`). Phase 2 is done once the house cuts are refitted on that
commit and round 21 is measured (running now, section 4).

DESIGN §10 planned Phase 3 as "three pieces at full polish: the map (look, heraldry, modes), the
court card, and the call", plus battle orders, with the exit "the author's verdict on look,
density and how many decisions a winter holds". Some of that is already built:

| Planned for Phase 3 | State |
|---|---|
| Battle orders | Built in Phase 1 (`FRAME-battle.md`, round 6) |
| The map's modes | Built in Phase 2 (DESIGN §23: seven modes, plus Reach) |
| The map's look and heraldry | **Not built.** Realms are flat tints; no house has arms |
| The court card (the winter's matters) | Built plain; never polished |
| The call (holy war, an ally's call) | Built plain; the author likes the war calls |
| Density: words and pages | Pages split once (2026-12-05); family and realm pages untouched |
| Decisions a winter holds | Never measured before this frame (section 2) |

So Phase 3 is now mostly **density and look**, not new rules.

## 2. What the screens hold now (measured)

`tools/inventory.mjs castile 4 --shots`: León and Castile under strategic play, loaded as a save
at 1105 and at 1150 into the built game at 390 px (this seed's realm fell before 1195). Words are
everything readable in the page body (not the top bar or the tabs); "screens" is the page's
height over the phone's. Screenshots of every page and map mode are in `out/baseline/` (not
committed): the look Phase 3 is compared with.

| Tab | Page | Words 1105 / 1150 | Controls | Screens 1105 / 1150 |
|---|---|---|---|---|
| Map | | 53 / 57 | 13 | 1.0 / 1.0 |
| Court | Matters | 63 / 47 | 7 | 1.0 / 1.0 |
| Court | Council | **408** / 298 | 32 / 27 | **2.5** / 1.9 |
| Court | Learning | 109 / 111 | 24 / 21 | 1.1 / 1.1 |
| Court | Plan and taxes | 268 / 226 | 13 / 12 | 1.8 / 1.6 |
| War | | 238 / **542** | 13 / 29 | 1.6 / **3.5** |
| Houses | Standing, Strength, Wealth, Court | 132-231 | 14-16 | 1.4-1.7 |
| Houses | Envoys | 189 / 245 | 33 / 29 | 1.3 / 2.0 |
| Family | The family | **408** / **381** | 7 / 8 | **2.7** / **2.7** |
| Family | The chronicle | 88 / 383 | 2 | 1.1 / 2.9 |
| Trade | Routes, Posts, Influence | 98-191 | 3-48 | 1.0-1.2 |
| Menu | | 127 / 131 | 5 | 1.0 |
| Realm sheet (the crown) | | 274 / 245 | 3 | 1.3 / 1.2 |

**7 tabs and 18 pages, 3,388 words in 1105 and 3,728 in 1150.** Four more runs (`out/inventory-more.txt`: Castile seeds
11 and 23, Byzantium seed 4, Jerusalem seed 11; Castile fell before 1150 on both) give the range
across houses and dates: **all pages 3,276 to 4,837 words**; the war page 287 to 712 words and 2.0
to 4.7 screens (Byzantium at war in 1150 the worst); the realm sheet 266 to 601 words, 2.5 to 2.7
screens for Byzantium and for Jerusalem in 1195; the family page 248 to 408 words; the council
360 to 435 words. The pages grow with the realm, so the targets below are read at the largest. What the screenshots add:
- **The family page is the one he skips, and it is the worst page for reading per thing to do:**
  about 400 words, 2.7 screens and 7 or 8 controls. The second paragraph explains what martial,
  stewardship and diplomacy mean on every visit; the succession forecast, the thing he was
  surprised by, is below the children, two screens down.
- **The war page puts the war last.** In 1150, at war with Compostela, the page opens with the
  army's raising, the war-weariness paragraph and five regiments he cannot afford (greyed out);
  the war itself, where to strike, how much to send and the battle plan, starts two screens down.
- **The realm sheet is 245-274 words for 3 controls.**
- **The council** is the heaviest page in 1105 (408 words, 32 controls).
- In the portraits, the three daughters of Sancho are nearly one face in one dress: the family
  page shows the art's sameness more than any other.

**The baseline sheets** (`out/baseline/sheet-cards.png`, `sheet-map.png`, `sheet-pages.png`;
ten kinds of card found open under strategic play on Castile and Jerusalem, the map's eight
modes and eight pages in 1150):
- **The cards are text on a pale panel over the map**, 25 to 118 words each, with no sitter and no
  arms: a ruler's death and Aragon's offer of a pact look alike. The crown card (118 words) is the
  longest.
- **Answers that cannot be given are shown greyed out**: two of five on the terms card, one of
  three on the crown card, one of four on the holy-war call. Each says why, which is useful, but
  they take the room the live answers need.
- **Two wording faults**: "The Fatimids bargains" (a plural house's verb) and "the Empire has
  called the faithful" (a sentence opening in lower case). Every card's title and first line
  will be read for both when F is built.
- **On the Realms map the neighbours share one beige**: Burgos and Pamplona (the Almoravids'
  in this run) and Zaragoza and Huesca (the Hudids') are one tone, told apart only by a border. DESIGN §7's tints from each house's arms were never built,
  because the arms were never built (E).

**How many decisions a half-year holds** (`sim/decisions.js`, built with this frame; a first
look at 2 seeds a house, 12 runs, so read the shape, not the decimals):

| | Per half-year | ±1 SE |
|---|---|---|
| New matters at court | 0.55 | 0.06 |
| Cards that stop the year | 0.26 | 0.03 |
| Half-years with no matter and no card to answer | **48.8%** | 2.8 |
| Longest run of such half-years in a century | 9.4 | |

DESIGN §4 asked that "a winter with no matter should be rare". About half are. Those
half-years still hold the plan, the armies and the envoys, but nothing asks him anything. This
is the largest finding of the prep, and it is a rules question, not a page question: it goes to
the author before Phase 3 decides how many decisions a winter holds (question 5).

## 3. The design rule

**Every line on a page either shows something that changes this half-year or offers something
to do.** What only explains goes behind a tap. What must not be missed (a ruler near death, a
child ready for a tutor) comes to the court, not to a page he has to visit. A new player sees
the few tabs the first winters need.

## 4. Prep work: done by me before any Phase 3 build, no approval needed

1. **Close Phase 2's measurement.** The house-cut refit (`sim/hard.js`, 200 seeds a house) is
   running on `281898b`; then the founded thrones (`sim/difficulty.js`), the core gate, gate:check
   and round 21 in `KILLGATE.md`. Done: KILLGATE's header and a section on rounds 18-20, which were
   each started and stopped as the rules moved under them (round 17 is the last complete one).
   Next: DESIGN §24 for what Phase 2 built since §23 (the second map, laws, the family's acts,
   deals, house temperaments, reach, posts down the routes, cultures).
2. **The screen inventory.** Done: five runs, three houses, 1105 to 1195 (section 2).
3. **Decisions per half-year at full size.** `sim/decisions.js` at 20 seeds a house, 120 runs,
   once the refit frees the cores: matters, cards, live answers, empty half-years, by house and
   by decade, so it shows whether the quiet comes early or late.
4. **The baseline look.** Done: every page and map mode in 1105 and 1150 in `out/baseline/`.
   Still to shoot: a succession card, a revolt card, a holy-war call and a battle report, which
   need a state where each is open. Then one sheet of them for the author.
5. **Carried faults, measured not fixed:** far vassals that remain (19 of 496 bound houses in 12
   runs: inherited, bound as peace terms in holy or ally wars, or stranded by later losses);
   a founded throne's Legacy reading 6.67; a deal binding Hungary for 60 gold; the trade houses'
   hoards (the Fatimids 12,112 gold in his 1200). Each gets a number and a line in the frame's
   status; any fix comes to him first.

## 5. Phase 3 builds: for approval

### A. Fewer tabs for a new player

| Option | What it does | Cost | |
|---|---|---|---|
| **1. Five tabs** | Map, Court, War, Houses, Family. Trade becomes a Court page (it is the purse's other half) and stays on the Map's Trade mode; the menu moves to an icon in the top bar | One afternoon; nothing hidden | **Recommended** |
| 2. Tabs that open with the game | First winters show Map and Court; War opens at the first war, Houses at the first envoy, Trade at the first post | More code; a returning player has to learn where things went | |
| 3. Keep seven, add a guide tour | The guide already points at tabs; extend it | Cheapest; does not answer "lost in all of the tabs" | |

### B. The family page and the realm sheet earn their place

- **The family page leads with what can end a reign:** the ruler (age, health, the chance of
  death this year), the heir and what a succession now would cost, then each child's next step
  (tutor, marry, land) with its button. What the abilities mean, the wider kin and the lineage go
  behind a tap. **Target in 1150: under 150 words and one screen (now 249 to 408, 2.1 to 2.9 screens).**
- **The realm sheet** shows authority against load, what is wavering and what to do about it; the
  full working stays one tap away (the grip is never simplistic, DESIGN §6). **Target: under 150
  words (now 245 to 601).**
- The court's notices already carry the warnings (built 2026-12-06). Check they cover everything
  the two pages hold that can end a reign.

### C. The war page puts the war first

A war being fought (where to strike, how much to send, the battle plan, the peace) opens the page;
the army's raising follows, and regiments that cannot be afforded fold to one line ("5 more
regiments, from 25 gold"). **Target in 1150 at war: the war's first choice on the first screen;
under 300 words (now up to 712 and 4.7 screens).**

### D. The council page cut in half

360 to 435 words and 28 to 36 controls across the five runs. Each seat becomes one line (who, their skill, their task)
with the change behind a tap. **Target: under 250 words.**

### E. The look: the map at full polish

- **Generated arms for every house** (DESIGN §7 promised them, none exist): a shield from a
  small grammar (field, division, one charge, tinctures by culture and faith), seeded from the
  house so it never changes in a run. Shown on the map's capitals, the ledger, cards and
  banners.
- Realm tints taken from their arms, so no two neighbours share one (§7).
- The manuscript look of §7 checked against the screens as they are: type, ground, sea.
- The portraits within one family vary more (face, hair, dress colour), inside FRAME-art's
  approved method: three sisters should not read as one woman.

### F. The court card and the call at full polish

The winter's matters and the holy-war call get the art pass of the portraits: the sitter, the
house's arms, one line of what is asked, the answers with what each costs. No rule changes.

## 6. Order

Prep 1-5 first (prep 1 is running). Then A, B and C, since they answer the author's own notes;
then D; then E and F, which need his eye on the sheets. Every step reports the inventory before
and after, and runs `npm run check` and the phone smoke. None of A-F changes a rule: the golden
set must not move.

## 7. What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| A new player finds what the first winters need | inventory in 1105 | 5 tabs; no page over 2 screens |
| The family page is worth a visit | inventory in 1150 | under 150 words, 1 screen |
| The realm sheet reads at a glance | inventory in 1105 and 1150 | under 150 words |
| The war is on the first screen when at war | inventory in 1150 at war, screenshot | the war's first choice above the fold; under 300 words |
| The council reads quickly | inventory in 1105 and 1150 | under 250 words |
| How many decisions a half-year holds | `sim/decisions.js`, 6 houses × 20 seeds | reported; the target is the author's (question 5) |
| No rule moved | golden set, `test/verbs.test.js` | unchanged by A-F |
| The look | the baseline sheet against the new one | the author's verdict |

## 8. Questions for the author (the default if unanswered)

1. **Tabs:** five tabs as in A1? Default: yes.
2. **The family page and the war page:** reordered as in B and C, explanations behind a tap?
   Default: yes.
3. **Heraldry:** generated arms from a small grammar, or arms hand-picked for the six playable
   houses and generated for the rest? Default: generated for all, the six checked by eye.
4. **Order:** density (A-D) before look (E-F)? Default: yes.
5. **Quiet half-years:** about half bring nothing to answer. Should a half-year always ask
   something (more matters, or one drawn whenever none is waiting), or is a quiet half-year
   welcome when the realm is at peace? Default: measure at full size first, then a frame of
   its own; no change to the matters' rules inside Phase 3 without his word.

## Status

Draft, waiting for the author. Prep 1 running (the refit); KILLGATE and DESIGN brought up to
date. Prep 2 done (five runs). Prep 4 done (`out/baseline/`, three sheets). Prep 3 (decisions
at full size) and prep 5 (carried faults) wait for the cores.
