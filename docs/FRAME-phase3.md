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

`tools/inventory.mjs`: a new game at 390 px, 12 half-years played by the smoke's player (1105). Words
are everything readable in the page body (not the top bar or the tabs). "Screens" is the page's
height over the phone's.

| Tab | Page | Words | Controls | Screens |
|---|---|---|---|---|
| Map | | 95 | 16 | 1.0 |
| Court | Matters | 119 | 10 | 1.0 |
| Court | Council | **468** | **35** | **2.7** |
| Court | Learning | 177 | 27 | 1.5 |
| Court | Plan and taxes | 312 | 16 | 1.9 |
| War | | 254 | 21 | 1.9 |
| Houses | Standing, Strength, Wealth, Court | 154-219 | 14-16 | 1.5-1.6 |
| Houses | Envoys | 205 | 34 | 1.6 |
| Family | The family | 267 | 7 | **2.2** |
| Family | The chronicle | 35 | 2 | 1.0 |
| Trade | Routes, Posts, Influence | 98-191 | 3-45 | 1.0-1.3 |
| Menu | | 154 | 5 | 1.2 |

**7 tabs and 17 pages, about 3,250 words.** The family page is the one he skips and it is two
screens of reading with 7 controls: the least to do per word of any page. The council is the
heaviest page in the game. The realm sheet (behind the crown in the top bar) is not in the
table; it is measured in the prep (section 4).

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
   running; then the founded thrones (`sim/difficulty.js`), the core gate, and round 21 in
   `KILLGATE.md`. KILLGATE's header still says round 17 is current: rounds 18-20 get their
   write-up or a pointer to where they are recorded. DESIGN gets a §24 for what Phase 2 built
   since §23 (house temperaments, deals, family, reach, posts down the routes, cultures).
2. **The screen inventory at three dates.** `tools/inventory.mjs` (built with this frame)
   measures words, controls and screens per page; it gains runs at 1150 and 1195 by a player
   that keeps its realm alive (the smoke's player clicks the first button and can lose it). It is the
   measure for every density change, and every page change reports it.
3. **Decisions per half-year at full size.** `sim/decisions.js` (built with this frame) at 20
   seeds a house, 120 runs, once the refit frees the cores: matters, cards, live answers, empty
   half-years, by house and by decade, so it shows whether the quiet comes early or late.
4. **A baseline contact sheet** of the look as it stands: the map in each mode, the court card,
   a call, a succession card, a battle report, the family page, at 390 px. This is what his
   verdict is given on, and what any polish is compared with.
5. **Carried faults, measured not fixed:** far vassals that remain (19 of 496 bound houses in 12
   runs: inherited, bound as peace terms in holy or ally wars, or stranded by later losses);
   a founded throne's Legacy reading 6.67; a deal binding Hungary for 60 gold; the trade houses'
   hoards (the Fatimids 12,112 gold in his 1200). Each gets a number and a line in the frame's
   status; any fix comes to him first.

## 5. Phase 3 builds: for approval

### A. Fewer tabs for a new player

| Option | What it does | Cost | |
|---|---|---|---|
| **1. Five tabs** | Map, Court, War, Houses, Family. Trade becomes a Court page (it is the purse's other half) and on the Map's Trade mode; the menu moves to an icon in the top bar | One afternoon; nothing hidden | **Recommended** |
| 2. Tabs that open with the game | First winters show Map and Court; War opens at the first war, Houses at the first envoy, Trade at the first post | More code; a returning player has to learn where things went | |
| 3. Keep seven, add a guide tour | The guide already points at tabs; extend it | Cheapest; does not answer "lost in all of the tabs" | |

### B. The family and realm pages earn their place

- The family page shows only: the ruler (age, health, chance of death this year), the heir, each
  child's next step (tutor, marry, land), and the acts that can be taken now. Lineage and the
  wider kin go behind a tap. **Target: under 150 words and one screen at 1150.**
- The realm sheet shows authority against load, what is wavering, and what to do about it; the
  full working stays one tap away (the grip is never simplistic, DESIGN §6).
- The court's notices already carry the warnings (built 2026-12-06). Check they cover everything
  the two pages hold that can kill a reign.

### C. The council page cut in half

468 words and 35 controls in 1105. Each seat becomes one line (who, their skill, their task)
with the change behind a tap. **Target: under 250 words.**

### D. The look: the map at full polish

- **Generated arms for every house** (DESIGN §7 promised them, none exist): a shield from a
  small grammar (field, division, one charge, tinctures by culture and faith), seeded from the
  house so it never changes in a run. Shown on the map's capitals, the ledger, cards and
  banners.
- Realm tints taken from their arms, so no two neighbours share one (§7).
- The manuscript look of §7 checked against the screens as they are: type, ground, sea.

### E. The court card and the call at full polish

The winter's matters and the holy-war call get the art pass of the portraits: the sitter, the
house's arms, one line of what is asked, the answers with what each costs. No rule changes.

## 6. Order

Prep 1-5 first (prep 1 is running). Then A and B together, since they are the author's own
notes; then C; then D and E, which need his eye on the contact sheets. Every step reports the
inventory before and after, and runs `npm run check` and the phone smoke.

## 7. What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| A new player finds what the first winters need | inventory: tabs and pages in the first 10 half-years | 5 tabs; no page over 2 screens in 1105 |
| The family page is worth a visit | inventory at 1150 | under 150 words, 1 screen |
| The council reads quickly | inventory at 1105 and 1150 | under 250 words |
| Every winter offers a real decision | `sim/decisions.js`, 6 houses × 40 seeds | half-years with no live choice under 10% |
| No rule moved | golden set, `test/verbs.test.js` | unchanged by A-E |
| The look | contact sheet before and after | the author's verdict |

## 8. Questions for the author (the default if unanswered)

1. **Tabs:** five tabs as in A1? Default: yes.
2. **The family page:** the four things in B, the rest behind a tap? Default: yes.
3. **Heraldry:** generated arms from a small grammar, or arms hand-picked for the six playable
   houses and generated for the rest? Default: generated for all, the six checked by eye.
4. **Order:** density (A-C) before look (D-E)? Default: yes.
5. **Quiet half-years:** about half bring nothing to answer. Should a half-year always ask
   something (more matters, or one drawn whenever none is waiting), or is a quiet half-year
   welcome when the realm is at peace? Default: measure at full size first, then a frame of
   its own; no change to the matters' rules inside Phase 3 without his word.

## Status

Draft. Prep 1 running (the refit); `tools/inventory.mjs` and `sim/decisions.js` built; prep 2-5 next.
