# Frame: Phase 3, calibration (approved 2026-12-08: "Go with your recommendations on all five, though a quiet year is fine")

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

**How many decisions a half-year holds** (`sim/decisions.js`, strategic play through the
player's verbs, 20 seeds a house, 120 runs; `out/decisions-20.txt`. A first look at 12 runs
read 0.55 matters, 0.26 cards and 48.8% empty):

| House | Half-years played | New matters | Cards | Empty | Longest empty run |
|---|---|---|---|---|---|
| Byzantium | 200 | 0.38 ±0.00 | 0.39 ±0.01 | 54.4 ±0.7% | 9.3 |
| Castile | 111 | 0.67 ±0.04 | 0.25 ±0.01 | 44.1 ±2.2% | 7.7 |
| Sicily | 186 | 0.44 ±0.02 | 0.21 ±0.01 | 55.7 ±1.3% | 11.8 |
| Rum | 128 | 0.51 ±0.04 | 0.19 ±0.01 | 54.0 ±2.2% | 9.6 |
| Jerusalem | 157 | 0.57 ±0.05 | 0.22 ±0.01 | 52.4 ±1.9% | 10.8 |
| Hungary | 139 | 0.62 ±0.05 | 0.25 ±0.01 | 46.0 ±2.4% | 8.7 |
| All | 153 | 0.53 ±0.02 | 0.25 ±0.01 | **51.1 ±0.9%** | 9.6 |

Matters and cards are per half-year; "empty" is a half-year with no live matter waiting and no
card; the longest empty run is in half-years, the mean over runs. Half-years played is the mean
(a run ends when the house falls or the century closes). DESIGN §4 asked that "a winter with no
matter should be rare". About half are, and the longest quiet stretch is near five years.
Those half-years still hold the plan, the armies and the envoys. The author's answer (question
5, 2026-12-08): "a quiet year is fine. Answering something every single of the 200 turns is
tedious." So this is reported, not tuned. If a five-year silence reads badly in play, it is a
rules question for its own frame.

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
| How many decisions a half-year holds | `sim/decisions.js`, 6 houses × 20 seeds | reported, no target: "a quiet year is fine" (the author) |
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

## 9. Calibrating against real play (approved 2026-12-08)

The author, asked whether Phase 3 should calibrate difficulty against his play as well as the
bot's: "Yes it should. I will continue play testing when I have time."

**Why.** Every level was sized on the strategic bot (`sim/hard.js`: about 30% wins at the
standard level). The author's first finished century beat that by a distance:

| Century | Level | Legacy (win needs 1.1) | Rung | Bot's win at that level | Bot's runs below his Legacy |
|---|---|---|---|---|---|
| Rum, to 1200 (2026-12-08) | standard, cut 0.11 | **4.84** | 1 of 22 | 27.5% (200 runs) | 99.0 ±0.7% (bot median 0.72) |
| Jerusalem, to 1200 (2026-12-09) | standard, cut 0 | **4.42** | 1 of 22 | 19% (200 runs) | 99.0 ±0.7% (bot median 0.89) |
| Fatimids, to 1200 (2026-12-12) | standard, cut 0.38 | **2.63** | 5 of 22 | 37.5% (200 runs) | 96.0 ±1.4% (bot median 1.57; round 22, 200 runs: 96.0 ±1.4, median 1.78, highest 2.79) |

The last column is the strategic arm of the gate for that house (200 runs at the house's
standard cut): round 21's, the code of 2026-12-09, for all three; for the Fatimids round 22's
too, the code he played (`6f144a8`). Rum's century was played at the old standard (cut 0.11),
harder than today's, so its comparison flatters the bot. Jerusalem, the hardest house: 2
provinces to 9 (most 12), the three objectives met (a port, Ascalon, Damascus), 11 wars
declared, 8 won and 1 lost, battles 19 won and 3 lost, three successions none lost, 1,262 gold
unspent at the end, authority never at its cap.

The Fatimids: 7 provinces to 10 (most 11), six realms bound, none lost to revolt; the three
objectives met (Jerusalem retaken, Cairo and Alexandria held all century, the Zirids brought
back to the caliph), which 2.5% of the bot's runs manage; 10 wars declared, 7 won and none
lost, battles 16 won and 5 lost; five reigns, four quiet and the last by oaths, none losing
land; authority at its cap 50 of 200 half-years from 1144; **3,033 gold unspent** at the end,
on an income of 95. A win, but not among the first three: Norway (3.81), Venice (3.67), the
Hammadids (2.93) and France (2.66) stood above it. Closer to the bot than the first two: his
Legacy is 1.5 to 1.7 times the bot's median (Rum 6.7 times, Jerusalem 5.0), and the bot's best
run (2.87) is above it.

One century is one draw, not a rate. **Three centuries on three houses each end above nine in
ten of the bot's runs at their level** (99.0, 99.0, 96.0): by the rule below this goes to the
author (2026-12-12).

**How.** Each century the author sends is read by `tools/century.mjs` (house, level, Legacy,
rung, idle gold, years at the authority cap, wars, reigns, objectives) and added to the table
above, here and in KILLGATE. The bot's runs at the same house and level give the comparison: the
share of its runs that end below his Legacy.

**The rule, proposed.** After three centuries on three houses: if every one ends above nine in
ten of the bot's runs at that level, a person's standard level is too easy, and the standard
level moves up to the bot's next (today's "hard" becomes the standard; the levels are refitted
under it). If they scatter, nothing moves and more centuries are asked for. The author decides
the move; this frame only says when to bring it to him.

**What his play also shows,** set against the carried faults (section 4, prep 5): 2,104 gold
unspent at the end of Rum, 1,262 at the end of Jerusalem and 3,033 at the end of the Fatimids
(the trade hoard, three times in three), Baghdad
and Mosul bound to Konya (far vassals). These
are measured with the bot first, then checked against his next centuries.

## Status

Approved 2026-12-08. A-D (density) built; measured with `tools/inventory.mjs` on the bots' own
saves (castile seed 4, Byzantium seed 4, Jerusalem seed 11; 1105, 1150, 1195; 8 dated states,
castile ending before 1195), 390 x 844, against the baseline in section 2:

| Claim | Before | After | Pass? |
|---|---|---|---|
| Five tabs | 6 and a menu | 5 (Trade is a page of the court; the menu an icon in the top bar) | yes |
| No page over 2 screens in 1105 | council 2.4-2.6, war 2.2-3.4, family 2.1-2.7, realm sheet up to 2.4, envoys up to 4.9 | at most 1.8 | yes |
| Family page in 1150: under 150 words, one screen | 248-408 words, 2.1-2.9 screens | 81-161 words, 1.1-1.9 screens | words in 2 of 3; the screen no: the portrait and the children take most of a screen |
| Realm sheet: under 150 words | 245-601 | 62-104 | yes |
| At war, the war first, under 300 words | up to 712 words, 4.7 screens, the war below the army | 306-358 words, at most 2.5 screens, the war and "where to strike" on the first screen | the war first yes; the words 6-58 over |
| Council: under 250 words | 360-435 | 113-165 | yes |
| Envoys (not in the table; the longest page left after B-D) | up to 500 words, 4.9 screens | 138-187 words, at most 1.4 | |
| Whole game, words over every page | 3,276-4,837 | 2,541-3,569 (20-27% fewer) | |

The chronicle still grows with the reigns (up to 7.4 screens in 1195); it is a record read
whole, and stays. What moved, all presentation: explanations behind a tap (the law, kin, the
abilities, how authority moves, how alliances work, how the plans meet); the army folded while a
war is on; unaffordable regiments in a fold; the council's orders and candidates in a fold per
seat, open when a change is planned; at most ten near houses and six hubs in view, the rest
folded, a planned choice keeping its fold open. No rule changed (the golden set and
`test/verbs.test.js` pass unchanged).

Prep 3 done: decisions at full size, section 2. F's wording faults are fixed: a realm named
for its people takes a plural verb ("The Fatimids bargain", "The Fatimids mass on the border"),
and an event line or card title that opens on "the Empire" is capitalised.

E in part (2026-12-08), presentation only, the golden set unchanged:

- Arms for every house (`src/ui/arms.js`), beside its name in the house picker, the ledger,
  the house sheet and the title of any card from another house, and above each capital on
  the map when zoomed in close enough to read them.
- Map tints: the 41 realms of 1100 without a set colour get a muted tint chosen by tool
  against their neighbours and their neighbours' neighbours, and nine set colours were
  lightened. Of the 320 pairs of neighbouring realms, none are closer than ΔE 15 (CIE76); the
  generated tints sit at least 26 from any neighbour.
- An aim's note reads "In history: ...", so "Antalya was taken in 1207" is not read as a thing
  that happened in the player's run.

- Portraits within one family vary: each face's proportions shift a little from the family's
  genes, the hair a shade lighter or darker, and the dress takes one of six dyes over the house
  colour, all from the sitter's name, so a person looks the same every time. Display only: the
  genes in the save are untouched. Checked by eye on five siblings of one Greek and one Castilian
  family (`out/look/sisters.png`, not committed).
- F in part: a card from another house shows its ruler's portrait and arms beside the title.

- F done (2026-12-08): every card from the turn (peace terms, demands, bargains, the holy-war
  call and vote, summons, deals, pacts, the crown, risings, allies' calls) carries one line of
  what is asked under its title. Every answer already showed its cost; declining a pact or a
  deal now says it costs nothing, which is what the engine does (a line in the log, no more).
  The court's matters had their line and priced answers from Step 1. Display only.

The manuscript pass (2026-12-09), at the author's word: "I want the polish of the screens, art,
prose, title menu, and map to be improved! High standards my friend". Display only; nothing
under `src/engine`, `src/data` or `sim` changed (the round-21 gate was running on them), and the
golden set passes unchanged.

- **Type and ground.** Two book faces, bundled into the single file so it works offline from a
  phone's downloads: EB Garamond for reading, IM Fell English SC for headings (both OFL, licences
  in `assets/fonts/`). Fell's old-style figures set "1103" as "IIO3", so its digits are taken
  from Garamond. The page is vellum: two noise layers, a rubric red for headings, ruled boxes,
  buttons with a pressed edge, the primary in vermilion. The five tabs carry drawn marks.
- **The map** is drawn from outlines, not tiles (`src/ui/mapgeo.js`): every border between two
  provinces is one smoothed line shared by both, so neighbours meet exactly; the coast is
  roughened a little and ringed by three ripple lines; unclaimed land is hatched; the sea carries
  small waves and its name in italic. Drawn naively it was slow: the first frame of the map took
  9.3 s in the phone smoke's browser and every move of a finger redrew all of it. The map is now
  drawn once into a picture a margin larger than the screen; a pan moves the picture, a pinch
  scales it until the fingers rest, and it is redrawn when the zoom settles or the colours
  change. The ripples are drawn from every fourth point with bevelled joins. Measured: tap to
  the map 0.6 s (was 9.3), a frame while panning 23 ms, while zooming 30 ms.
- **The title** is the map of 1100 itself, faded into the page, each house's capital marked, the
  arms of the eight houses under the name. It carries the author's new name and the era as its
  subtitle (SPEC, 2026-12-09): "Borrowed Crowns", "The Crusades, 1100". The fade ends above
  the southern edge of the map's data, which showed as a hard line across the Sahara. The picker lists the houses with their arms and a
  row of lozenges for how hard each is.
- **Prose.** The guide's ten notes rewritten shorter with the same facts. The season's report:
  an unanswered matter and the answer then taken are one line ("Serbia wavers: no answer came,
  so the marked one stood, “Ignore it.”"), where they were two that read as separate events; an
  answered one reads "you answered, “Endow them.”"; small counts are words ("one province");
  "no battle; theirs went to work unopposed" is "their army met no one in the field"; the
  report is titled "Winter 1102".

Waiting on the gate: the matters' own lines (`src/data/matters.text.js`) are read for the same
standard after the gate finishes, since that file is under the gate's hash. Done 2026-12-18, after round 29: the lines are plain and concrete and none tells the
ruler what to feel; eight broke the file's own rule that every line serves a realm of any faith.
Heresy, its sect, pilgrims and town fires are drawn for every faith, and spoke of priests,
sacraments, a bishop, the gospels, shells and a cathedral; the see, drawn for Latin and Orthodox
realms alike, had a letter from Rome; a marriage offer assumed a daughter. Rewritten, ids kept.

E and F built (2026-12-08 to 2026-12-10), presentation only, the golden set unchanged:

- Faces within a family vary: each sitter's proportions shift a little and the dress takes a dye
  of its own beside the house colour, both from the sitter's name. The genes in the save are
  untouched, so a family still shares its looks.
- Every card shows a question in one line under its title, and declining a pact or a deal says it
  costs nothing (what the engine does).
- The sitter and the house's arms on every card from another house. A rival's ruler has no name
  in the engine, so the caption names the house ("ruler of Aragon, 27"). The crown and reign
  cards show your own new ruler as the family page draws them (2026-12-10).
- The manuscript pass (2026-12-09): book type, vellum, the map drawn from outlines, the title.
  Then the dark mode (2026-12-09).

- A sitter on the matters at court that come from another house, and on the demand and summons
  cards (2026-12-10, once the round-21 runs ended): one field each in `src/engine/views.js`
  (`who`), drawn as the other cards draw theirs. Rumours and matters of your own realm have none.
  The revolt has no one to sit for it.

**Re-measured on the default branch (2026-12-17)**, the same three saves, after the rules and
pages added since (capture, levels, battle losses, posts along routes). Three pages were over
their bars and were folded, display only (`src/ui/app.js`; the golden set unchanged):

| Page | Before | After | Pass? |
|---|---|---|---|
| Family, 1150 | 157-166 words, 2.1 screens (six children, each a portrait and buttons) | 131-134 words, 1.7-1.8 screens: the eldest three and the heir in view, the rest behind "N more children", open when a plan concerns one | words yes; one screen no, as before |
| War at war, Byzantium 1195 | 427 words, 3.3 screens: eleven places to strike, four battles, a standing note | 322 words, 2.8 screens: four places (the chosen first) and "More within reach"; the last battle and "N earlier battles"; how armies move behind a tap; "no new war: you are already waging one" left out | 22 words over: the four battle plans' lines are the choice itself and stay |
| Trade: Posts | 241-306 words, up to 2.5 screens (2.1 in 1105): it grew with posts along routes | 193-247 words, 1.6-2.0 screens: how posts grow behind a tap; two charters in view and "More hubs", open when one is planned | yes |

The matters' box also says, behind "How gold is asked", that a price is sized by the realm's land
and trade before upkeep, not by the net the top bar shows (an open fault since round 23).

**The look, for the author's verdict** (section 7): the baseline sheets of 2026-12-08 (ten cards,
the eight map modes and eight pages, before A-F) against the same cards, modes and pages today,
light and dark, from the same saves (`out/look/`, not committed). What the sheets show:

- The cards: a sitter and arms on 9 of the 10 (not the revolt; the demand's was added after the
  sheets were drawn); a question under every title.
- The pages: five tabs with drawn marks, rubric headings, the war first on the war page, the
  council at a third of its length.
- The Realms map in 1150 (Castile, seed 4): most of Iberia is one beige. Checked: it is the
  Almoravids and the seven realms bound to them, drawn in their liege's shade as designed, not
  neighbours that look alike.

**Closed for 1100 (2026-12-18).** The measurement behind the close is KILLGATE R29 (the whole
gate) and R30 (gate:check, Castile refitted alone, every house in band on gate:best).
