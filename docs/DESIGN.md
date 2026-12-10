# Borrowed Crowns (formerly Middle Sea): Phase 0 design proposal

Stage 3 of the workflow. It covers the stack, the architecture, the screens,
the look and the build plan. **Approved by the author, 2026-11-29**, with two
conditions now written in: the grip is not to be simplistic (§6), and a turn is
never just a couple of buttons and "next" (§4).

Inputs:
- `SPEC.md`: the game and every decision.
- `KILLGATE.md`: what four rounds of the numbers model showed.
- `FRAME-holywar.md`: crusade and jihad, approved and built in the model.
- `HISTORY.md`: what is checked about 1100.

The first playable prototype is Phase 2 (section 10). Phases 1 and 2 are about
three working sessions.

---

## 1. Decisions already made

| Decision | Source |
|---|---|
| A dynasty ruling a state; the ruler's authority is the scarce resource, tested at every succession | SPEC; author, round 0 |
| Eras as separate campaigns on one map and one engine; the first is 1100-1200 | SPEC; author, round 0 |
| Half-year turns: winter for the court, summer for the campaign; 200 turns an era | SPEC |
| Battles of three or four orders on one resolver; no tactical grid | SPEC; author, round 0 |
| Phone first, installable, offline, no accounts | SPEC; every earlier build |
| Win: Legacy of 1.1 or more and the top quarter of the ladder (top third until 2026-12-01); Legacy paints the map at 1100 wealth, plus half of each level grown since (2026-12-01) | Author, rounds 2-3 and 11 |
| Strategic play beats timid and aggressive play; sitting still loses unless heavy in trade and diplomacy | Author, round 2 |
| Building pays inside good play but never wins alone; wide with no depth is not viable | Author, round 3 |
| Influence in proportion: influence squared over the sum; under a tenth of the leader, nothing | Author, round 3 |
| Crusade and jihad as the era's major mechanic, with military orders and patrons | Author, round 3; FRAME-holywar |
| Jerusalem the hardest house, Rum hard; Sicily easy but not this easy | Author, rounds 2-3 |
| Six playable houses: Byzantium, Castile, Sicily, Rum, Jerusalem, Hungary | SPEC |
| Real rulers start the era as they were; heirs born in play are generated | CLAUDE.md |

## 2. Stack

| Choice | Decision | Why |
|---|---|---|
| Shape | **B: vanilla ES modules, no build step, bundled to one file for release** (`game-scaffold init.mjs --shape=B`) | A simulation game. The kill-gate model is already this shape and runs headless in Node, so the bots and the gate move across unchanged |
| Rendering | DOM for every screen; **one canvas for the map** | 122 provinces with pan, zoom and map modes; everything else is cards and lists |
| Map | Built once from Natural Earth coastlines by a committed tool, Imperator's `build-map.js` adapted. Provinces are assigned to land tiles by nearest capital, with a short table of hand corrections | Real coastlines with no hand-drawn map to maintain. Proven on Imperator and Vikingr |
| Heraldry | Generated in code from each house's seed: The Lists' `heraldry.js` | 63 houses in 1100, and new ones born in play, each need arms no one draws |
| Saves | Guarded `localStorage`; key `middlesea.save`; `{ v, state }` with a migration chain; text export `MSEA1.`; autosave every winter | The contract every earlier build kept |
| Tests | Node's test runner: invariants, the save contract, bots, the gate's claims; phone smoke at 390×844 with the preinstalled Playwright | As Touchline, The Lists, Imperator |
| Deploy | GitHub Pages from the default branch; itch.io zip later | As before |
| Dependencies | None at runtime | — |

## 3. Architecture

```
src/
  data/                 logic-free tables; numbers marked tuned, not sourced
    era1100.js            provinces, realms, rulers, holy places, hubs, orders (from prototypes/killgate/data.js)
    map.js                GENERATED tile grid and province shapes (tools/build-map.js)
    tuning.js             every number in D, one table
    names.js              names for generated heirs and new houses, by culture
  engine/               pure: (state, input) -> state. No DOM, no Date, no Math.random
    rng.js                named streams, state in the save (kit copy)
    turn.js               newGame, advance (winter or summer), the order of a turn
    derive.js             every number a screen shows: load, margin, odds, costs, shares, lock reasons
    authority.js          authority, load, loyalty, revolts, succession
    realm.js              provinces, building, walls, taxes, men, money (one ledger)
    war.js                declare, the summer engagement, sieges, peace: ONE resolver for hand, auto and bots
    diplomacy.js          marriage, ties, vassals, coalitions and fear, unions
    trade.js              posts and proportional influence
    holywar.js            zeal, the call, the answer, Outremer, jihad's binding, the orders
    legacy.js             Legacy, the ladder, the win
    policy.js             the policy builder: the player's options and every rival's temperament
    save.js               versioned saves, migrations, MSEA1 codes
  ui/                   reads view(state); computes nothing
    map.js  court.js  campaign.js  call.js  realm.js  dynasty.js  chronicle.js  ladder.js  newgame.js
tools/                  build-map, bot, smoke, check-bundle, make-icons, stamp
sim/                    game-measure kit + adapter.js; gate.js and check.js move here from prototypes/killgate
```

Import direction: `ui → engine → data`. The engine never imports the UI.

**The numbers model retires in Phase 1.** Its rules move into `src/engine/`
split by subject, as above. Its gate and check then call the engine itself,
through the game-measure adapter. Phase 1 is done only when the engine
reproduces round 4's tables within their noise. Two models drift (The
Company's lesson; CLAUDE.md), so from then on the game is the only model.

**One rule for the player and every rival.** A rival's winter is the policy
builder choosing among the same verbs the player's screens offer (rule 7). A
test drives the player's verbs with a policy and asserts the end state is
byte-identical to the policy driving the rules directly. That is Deep Time's
rule: what is measured is what is played.

## 4. A turn, on the screen

**Winter: the court.** The author: "make sure the turns aren't just hitting a
couple buttons then hitting next". So a winter has two layers:
1. **Matters.** Two or three each winter, drawn from the realm's state, never
   from a script:
   - a vassal asking for land or threatening to leave;
   - a neighbour's ruler dying with your claim or tie in the line;
   - a marriage offer;
   - a merchant house wanting a post at a hub;
   - an order asking for a patron;
   - a frontier lord asking leave to raid;
   - a rival massing on the border;
   - a call building in Rome or among the emirs;
   - a province with low loyalty;
   - a debt falling due.

   Each matter has two or three answers. Each answer shows its cost and its
   effect from `derive`, and each is best on some seeds: the instruments
   measure every matter as they measure every policy part (rule 2).
   A matter cannot be skipped. Ignoring it is one of its answers, with its own
   price.
2. **Standing orders.** Taxes, building, walls and the army's levy carry
   forward until changed. They are one card, and changing them is a choice,
   not a chore.

Then **end the winter.** The chronicle opens the next winter with what
happened and what is coming. Phase 2 measures decisions per turn: a winter
with no matter should be rare, and the playtest says whether three matters is
too many or too few.

**Summer: the campaign.** Each war asks once:
- *commit*: how much of the army to send;
- *press or hold*: whether to push a won field to a siege.

A battle is resolved and reported in a line. Quiet summers pass with one tap.

**Between them, cards that stop the year:**
- *a holy war call*: the four answers, each with what it costs and gives;
- *a succession*: the new ruler, the authority inherited, and what is
  wavering;
- *a revolt*;
- *a peace offered*.

Each card shows what an option costs and what it needs, never what it will do
(game-building: chance moves numbers, never decides what beats what). Matters
and cards are both decks with ids, and no authored line repeats in a run
(Divine Mismanagement's deck, from the first commit that writes one).

## 5. Screens

| Screen | What it does |
|---|---|
| **New game** | Six houses, each with its difficulty shown openly (Byzantium and Sicily easier, Jerusalem the hardest), its ruler, its heir and its first trouble. A seed for replay. The tutorial start (section 12) |
| **The map** (main) | The 1100 map with pan and zoom. Modes: Held, Bound, Influence, Faith, Zeal, Trade. Tap a province (holder, wealth, walls, loyalty, who sways it and by how much) or a realm (its ruler, its strength, its ties to you). The top bar: the year and season, gold, and **the grip** (authority against load, section 6) |
| **The court** (winter) | The winter's decisions as one card; each line shows its cost and effect from `derive` |
| **The campaign** (summer) | Your wars: the front, the armies committed, sieges in progress, the war score. Commit and press or hold. A one-line report per engagement |
| **The call** | A holy war called: who calls, the target, the zeal, and the four answers with their costs and gains |
| **The realm** | Your provinces with loyalty, wealth and cost to hold; your vassals and their loyalty; your posts and influence; your patronage |
| **The dynasty** | The ruler, spouse, children and kin; ages; the heir; the succession law. Ties by marriage to other houses |
| **The chronicle** | The century so far, dated, with the map snapshot at each ruler's death (the Legacy gallery, SPEC) |
| **The ladder** | Every house's Legacy, yours marked; at the era's end, the verdict |

## 6. The grip: showing authority without a spreadsheet

Authority and load are the game's centre, and the player must feel them
without doing arithmetic. One bar, **the grip**, shows authority filled
against load. It is green with room to spare, amber near the line and red past
it. A notch marks where the heir would stand if the ruler died today.

- Every action that moves it shows how far, before it is taken. For example,
  annexing Zaragoza might add 9.5 to load and cost 3 authority.
- The chronicle warns, in words, when the notch is past the line. Round 4
  measured what that means: a succession past 1.25 loses land three times in
  four.

**Not simplistic** (the author). A tap on the grip opens its working, every line
from the same function the engine uses (rule 1):
- *Authority:* where it stands, what it settles toward (stewardship, holy places
  held, taxes), and what moved it this year (battles, wars, annexations, gifts,
  answers to calls), with dates.
- *Load:* every province and vassal with its cost to hold, and why. Distance
  from the capital, faith, tongue and fresh conquest are each a column, and
  the size brake is shown as its own line.
- *The heir:* age, what share of authority they would inherit, and the
  resulting notch. Beside it, which provinces and vassals would test their
  loyalty against them, ranked by how likely each is to break.
- *The trend:* authority and load over the reign, as a small chart with a key.

## 7. Visual identity (proposal; the author's to change)

**A manuscript map**: the page of a twelfth-century world map, not a
spreadsheet.

| Token | Colour | Use |
|---|---|---|
| `--vellum` | `#EFE6D2` | Ground: land, cards |
| `--sea` | `#C9D3CF` | Sea, calm and low |
| `--ink` | `#2A2420` | Text, borders |
| `--ink-2` | `#6B5F55` | Secondary text |
| `--vermilion` | `#B8432F` | **You**: your land, your banner, primary buttons |
| `--gold` | `#B8902F` | Money, honour, the grip's fill |
| `--lapis` | `#2E4A7D` | Latin Christendom on the Faith and Zeal modes |
| `--porphyry` | `#6B2E4F` | Orthodoxy (Byzantium's purple) |
| `--malachite` | `#2F6B4F` | Islam |
| `--danger` | `#8C1C1C` | Revolt, a capital besieged, the grip past the line |

Other realms on the Held mode take muted earth tints from their arms, so no two
neighbours share one. Type: a book face with small capitals for headings, and a
plain face with tabular figures for numbers. No pixel art in the prototype: tinted
provinces, generated arms, and the map's own coastlines carry the look.

**By night (dark mode, 2026-12-09).** The author: "Begin working on the dark mode". The
page follows the phone's setting; the menu's "The page" fixes it light or dark on this device
(`src/ui/theme.js`, localStorage `middlesea.theme`, never in a save). Every colour on the
screens is a token in `styles.css`; `:root[data-theme="dark"]` is the night set: an oak-brown
ground (`--vellum` `#1D1915`, `--card` `#29231D`), ink the colour of the day's vellum
(`#E9DFCB`), red, gold and lapis lifted to read on it (WCAG on a card: ink 11.7:1, ink-2
5.9:1, vermilion 4.6:1). The map's colours are worked out for the day page (a realm's shade
is its house colour mixed toward the parchment); by night `tone()` folds every colour paler
than OKLab lightness 0.56 down toward the ground and leaves stronger ones alone, so the order
holds: your realm in its own colour (lifted to 0.5 if darker), other realms in muted shades,
land no one holds nearest the ground. The enemy on the war map is the one colour chosen apart:
dark by day, pale by night. Portraits and arms are pictures and are the same either way.

## 8. Saves

- Key `middlesea.save` (a contract, never renamed). Payload `{ v, state }`,
  a migration chain, and a fixture from every shipped version.
- Autosave at every winter; one manual slot; text export `MSEA1.` and a file
  download.
- The RNG's state is in the save, so a reload cannot reroll a battle.

## 9. Instruments

| Tool | Question | Must assert |
|---|---|---|
| `check` | Is anything impossible happening? | Determinism; every run ends and moves its clock; every province held by a living realm; gold == ledger |
| `gate` | Do the kill gate's claims still hold in the game? | Every table of KILLGATE round 4, with run counts and noise, from the engine |
| `gate:check` | Is anything declared decoration? | Every policy part and world switch changes the end state on 10% of seeds |
| `verbs` | Is what is measured what is played? | A policy driving the player's verbs ends byte-identical to the policy driving the rules |
| `bot` | Can a century be played? | 50 runs a check, every house; no stalls |
| `smoke` | Does it work on a phone? | 390×844: every screen renders with no overflow and no raw tokens; a reload keeps the save |

## 10. Build plan

| Phase | Builds | Exit criteria |
|---|---|---|
| **1. Engine and instruments** | Scaffold the repo as shape B. Move the model into `src/engine` by subject. The map from Natural Earth. `sim/` with the gate. Saves. The PWA shell. Plain placeholder screens for the map and the court | The engine reproduces round 4's tables within noise. **Then the carried claims pass** (KILLGATE R4.3): 2-5 crusades and 2-5 jihads a century on most seeds; each answer best on some seeds; patronage paying on the latin frontier; building paying inside good play. Installs on a phone |
| **2. First playable: the prototype** | Every screen in section 5, plain: the map with its modes, the court, the campaign, the call, succession and revolt cards, the realm, the dynasty, the chronicle, the ladder. All six houses | **The author plays a century on a phone** and says what is wrong. Smoke clean at 390 px; the verbs test passes |
| **3. Calibration** | Three pieces at full polish: the map (look, heraldry, modes), the court card, and the call. Battles gain their three or four orders (deployment, the reserve, press or withdraw) on the one resolver | The author's verdict on look, density and how many decisions a winter holds |
| **4. Vertical slice** | One house at full depth: its events (a deck that never repeats, Divine Mismanagement's), its era goals, the tutorial as predicates | The author wants to play the next ruler |
| **5. Breadth** | All six houses at that depth; innovations; the council; laws; sound; the release kit. Then the next era | Every claim on target; each house playable to the end |

## 11. Scope pushback, recorded

- **A century is 200 turns.** At two minutes a turn that is nearly seven
  hours. Defaults that carry forward, quiet turns of one to three taps, and the
  cards that stop the year only when something is decided keep a century to
  three or four sessions. Phase 2's playtest measures it. If it is too long,
  the fix is yearly turns with the summer inside them, not fewer decisions.
- **Left out of the prototype:**
  - battle orders (Phase 3);
  - written events and prose (Phase 4);
  - innovations, the council, laws, era goals (Phases 4-5);
  - later eras, sound, pixel art.

  Each comes back with a frame and a measurement.
- **History in content.** Only what `HISTORY.md` marks checked is said as fact
  in the game's notes. Everything else is labelled the game's invention, and
  the notes say once, plainly, how holy war is simplified (FRAME-holywar,
  tone).

## 12. Questions for the author (the default if unanswered)

1. **The tutorial start.** Sicily, the easiest house with a short coast and
   one hub (the author: "Unless we want it as the tutorial state")? Default:
   yes, Sicily, with the first ten winters guided.
2. **The palette** in section 7. Default: as proposed.
3. **Numbers or words for authority.** The grip bar plus numbers on tap
   (default), or words only ("firm", "strained", "failing")?
4. **Turn length.** Half-years as decided (default). Phase 2's playtest
   decides whether to fold summer into a yearly turn.

---

## 13. Phase 1, as built (2026-11-29), part one

Where the build differs from the plan above, this section wins.

**Built:**
- **The engine.** The kill-gate model was moved into `src/engine/` by subject:
  geo, world, authority, realm, trade, legacy, diplomacy, war, holywar, turn
  and policy, with the data split into `src/data/era1100.js` and `tuning.js`.
  The move was mechanical, and it was proved before the prototype was retired:
  **336 runs** (4 world settings × 6 houses × 8 bots) ended byte-identical to
  the prototype. `prototypes/killgate/` is gone; git keeps it.
- **One rule change, deliberate.** Every realm now decides from the winter as
  it stands, and the decisions are carried out after. Before, each realm
  decided in turn and saw moves made earlier the same winter. A person
  deciding from the screen cannot do that, so the bots no longer can. Peace is
  now made at the end of the summer, which is the same point in the turn
  (proved neutral: the only runs that changed ended identically, one step's
  bookkeeping sooner).
- **The facade** (`src/engine/game.js`): `newGame`, `advance`, `view`, the save
  contract (key `middlesea.save`, `v` 1, `MSEA1.` codes), and the winter's
  options with their prices and the reason any is closed. The player's
  standing orders (the answer to a call, terms at a peace, mercenaries) answer
  for the player between decisions.
- **Tests:**
  - *verbs*: every temperament on every house, through the player's verbs,
    ends byte-identical to the rules;
  - *invariants*: clocks move, nothing non-finite, no land held by the dead,
    deterministic;
  - *the save contract*, with its v1 fixture;
  - *the golden set*: twelve centuries hashed.
- **Instruments.** `sim/gate.js` and `sim/check.js` run on the engine.
  `sim/adapter.js` and `sim/bot.js` connect the game-measure kit through the
  player's verbs.
- **The shell,** from `game-scaffold` shape B: the installable site, the
  service worker, icons, the Pages workflow, the bundle (257 KB), the bundle
  check and the phone smoke test.
  - `tools/bundle.js` gained ring linking: the rules' modules import one
    another in a ring, as the rules call one another, and the kit's bundler
    refused cycles and then looped forever on them. It is a local change, to
    go back to Game-Workshop.
- **The map,** from Natural Earth (`tools/build-map.mjs`, after Imperator's):
  223 × 191 tiles, 122 provinces on 38 landmasses. Each tile belongs to the
  nearest capital *on the same landmass*, within the province's reach.
  Without the landmass rule, Ireland was Welsh and Corsica Sardinian.
- **Placeholder screens** (§10, Phase 1):
  - the court, with every winter option priced;
  - the campaign summer;
  - the map in Held mode, tap for a province;
  - the realm;
  - the menu.

  New game starts Sicily, the tutorial house; "Choose a house" picks any
  other. Smoke clean at 390 × 844.

**Measured on the engine** (26,400 runs, 132 arms × 200 seeds, ±1 SE). The
winter change moved nothing past the noise of round 4:

| | Engine | Round 4 |
|---|---|---|
| Strategic wins, top three | 27.6 ±1.3%, 10.8 ±0.9% | 27.8 ±1.3%, 11.8 ±0.9% |
| Strategic ahead of careful, wide, blob (houses) | 5, 6, 6 of 6 | 5, 5, 6 of 6 |
| Passive, tall, merchant win | 0.5, 3.6, 28.6% | 0.4, 2.8, 28.3% |
| Strategic minus blob, with and without authority | +27.2, +18.7 | +27.7, +20.4 |
| Over-reach above 1.25 cracks at succession | 73.4 ±0.4% (10,884) | 74.0 ±0.4% |

`gate:check`: deterministic; all 34 policy parts and 11 world switches change
the end state on 10% or more of 40 seeds.

**Still open for Phase 1's exit** (KILLGATE R4.3, unchanged by the move):

| Claim | Pass | Now |
|---|---|---|
| Crusades a century | 2 to 5 on most seeds | 0.82; 2-5 in 20.3% of runs |
| Jihads a century | 2 to 5 on most seeds | 1.65; 2-5 in 54.3% |
| Each answer best on some seeds | yes | the four answers give the same win rates |
| Patronage pays on the latin frontier | yes | it costs 10.5 ±2.8 points as Castile, 6.0 ±3.0 as Sicily |
| Building pays inside good play | yes | −1.0 ±1.2 `~` |
| War pays inside good play | yes | strategic play without war wins 8.9 ±1.2 points *more* |

Next: tune these in the engine, measured with the gate; then Phase 2.

## 14. Playtest 1 (2026-11-29): what changed

The author played Sicily to 1128 (SPEC, decisions, 2026-11-29). What was built
in answer; where it differs from §4 and §5, this section wins.

- **No choice fails silently.** `turn.js budget()` is the one list of a
  winter's purchases in the order the engine pays them (piety, building, walls,
  then trading post and patronage). The engine carries out what can be paid
  and records the rest as refused, with the reason; `plan()` gives the court
  the same list while the player chooses. The fault behind it: patronage
  chosen in the same winter as building and walls (116 gold: 30 + 60 spent,
  25 left of the 40 it costs) was dropped without a word, several times.
  Marriage, vassalage, folding in and war report their refusals too.
- **War orders.** Each war the player is in takes orders: where to strike
  (any province the side can reach; the general's own choice is marked), how
  much of the army to send (light 0.5x, usual, everything 1.25x, capped at the
  whole army; losses scale with it), press or hold, and in winter make peace
  as the war stands (a side's leader) or leave (an ally). Orders are given at
  court or before the summer's battle and stand until changed. No bot gives
  orders, so the gate is unchanged.
- **Reports.** Every battle the player is in: the men on each side, their
  strength as they met (generals, home ground, a capital's last stand, luck),
  the siege, the fall. Every peace and its outcome. News of the world: holy
  wars called and ended, realms that fall. Births, matches, successions.
- **The map is the main screen.** Pan with a finger, zoom with two (or the
  wheel or the buttons). Four modes: realms, war (your side, the enemy, the
  target of each war you lead), trade (your influence by share, hubs, posts)
  and faith. Tap a province for a card: what it is, who holds it, what it
  weighs on your grip, who sways it, and this winter's actions there (build,
  walls, release; war, marriage, vassalage, folding in, trading post).
- **Panels:** Court (the plan with its running budget, taxes, piety,
  patronage of an order, standing orders), War (each war's sides, what each
  sends, the score against what wins it, what ends it, targets, orders, the
  last battles), Family, Trade, Menu. The grip's working opens from the bar.
- **The family is named** (`src/data/names.js`): the 1100 families as checked
  in `HISTORY.md` §1, children born in play by culture. Only the player's
  house is named, from its own random stream.

- **House colours and the map's reach** (the author, the same day): every
  realm in its ruling house's colour, bound realms in a pale shade of their
  liege's, your realm by its heavier border; unclaimed land hatched. Thinly
  held provinces are drawn from seats (`tools/build-map.mjs`); see
  `HISTORY.md` §3. The map is only drawn: the rules never read its tiles.

**Proved neutral for the rules:** with the new log entries, names and the
dynasty record stripped, all 12 golden centuries end byte-identical to the
commit before the playtest, so the gate's tables stand as measured in §13.

**Not built, waiting on the author:** `FRAME-trade.md` (routes, goods,
ventures, charters) and `FRAME-newhouse.md` (your own house on a throne of
1100 first; a lord inside a kingdom as its own frame). The winter's matters
(§4) are still Phase 2.

## 15. The winter's matters and playtest 2 (2026-11-29): what changed

Where this differs from §4, this section wins.

- **Matters** (`src/engine/matters.js`), as §4 planned. Every living realm draws
  up to three each winter from its state: debt, a restless province, a stronger
  neighbour massing, a wavering vassal, a marriage offered, merchants seeking a
  charter, a military order seeking a patron, a frontier raid, a holy war being
  preached (only to a prince able to call one), the men of religion. Each has two
  or three answers with their cost and effect as numbers; the last is what
  ignoring it costs, and is taken when no answer is given. The player's matter
  opens with an authored line from a deck that never repeats in a run
  (`src/data/matters.text.js`, 52 lines). A winter with no matter: about 1 in 12.
- **Cards** (`src/engine/cards.js`). The author: "Make sure no decisions are made
  without the player choosing it." The terms of a won peace (take land and which,
  bind, or tribute), the answer to a holy war's call, and a friend's or vassal's
  call to arms stop the year; the turn cannot end until each is answered. A card
  raised in summer is resolved before the next half-year begins; in winter, after
  every realm has made its plan (the player plans with the card open), which keeps
  the verbs test true. Rivals decide the same matters at once by policy.
  Mercenaries moved from standing orders to the War tab; the other standing
  orders are now only the bots' answers.
- **War in plain words.** No raw score: "you are more than halfway to victory",
  a bar, and "holding their land and winning battles moves it". One short line a
  battle with the one reason that mattered. Icons for gold, authority and the army.
- **A house of your own** (`FRAME-newhouse.md` B): any throne of 1100 bound to no
  one, house and founder named, lord or lady, 15 points over martial, stewardship
  and diplomacy (2 to 8 each), an age that sets the family. Measured difficulty
  for every such throne (`sim/difficulty.js`, written to `src/data/difficulty.js`)
  is shown on the picker in words. The tutorial stays Sicily.
- **Portraits** (`src/ui/portrait.js`) for the family, from culture, faith, sex,
  age and rank. A layered pixel style is proposed to replace them
  (`FRAME-art.md`); the author chooses the style.

Measured in KILLGATE round 5.

## 16. Battle orders and the council (2026-11-29)

- **Battle orders** (`FRAME-battle`, approved and built): each war each summer, a plan
  (pitched battle, hold strong ground, raid and harry, siege) and who leads (the ruler in
  person, or the marshal or a captain). Every realm gives its plans as war orders with its
  winter decisions; a war with no order fights a pitched battle. A traitor on a council can
  leak the plans; a marshal sent to scout tells the enemy's.
- **The council** (`FRAME-council`, approved and built): on the Court screen, four seats
  with the culture's titles, each a person with skill and loyalty, a standing bonus and a
  task a winter aimed at a realm or province where it needs one. Candidates wait at court; a
  grown heir can be seated to learn. Disloyalty: rumours first (a matter), then
  embezzlement, leaked plans or a faction, and flight. Every realm has a council; rivals
  choose by temperament.
- The load cache (`world.js` index) is invalidated when a province's faith weight changes
  (the chaplain's easing): the verbs test caught the two paths reading different loads.

## 17. Objectives, trade and a lord inside a kingdom (2026-11-30)

- **Objectives** (`FRAME-objectives`): three aims a century for every house, chosen at a new game
  from its realm's list; 0.1 Legacy each met; good play aims at them. The Menu shows them.
- **Trade** (`FRAME-trade`): routes, goods, ventures and charters; the Trade tab and the map's
  trade view. The flat hub and post gold is gone: a hub's holder and the realms that sway it share
  its routes' gold.
- **A lord inside a kingdom** (`FRAME-newhouse` A): a fief carved from a kingdom, or a vassal
  realm of 1100; summons, favour, grants, and rising by choice. The liege's box on the Court
  screen shows favour, tribute, his strength and grip, and the rising.

## 18. Troops, the guided winters and the playtest build (2026-11-30)

- **Men-at-arms** (`FRAME-army`, approved, §8 as built): the levy and five types of regiment,
  named by culture, recruited, refilled and disbanded on the War tab; battles weigh each type by
  the plan its side fights with and by what the enemy brings. Every realm recruits by the same
  rules.
- **The tutorial's guide** (§12's "first ten winters guided"): one card a winter for the first
  ten, each on one system and pointing to its tab (`src/ui/guide.js`). Only in a game begun as
  the tutorial; "No more guidance" puts it away for good.
- **A small house measured against its own start:** a founded house's Legacy counts against its
  1100 holdings or 2, whichever is larger, not the great houses' floor of 6 (the author, on
  2026-11-30: "Sure"). Round 7 found 27 of 50 thrones never won by a founded house under the
  floor of 6.
- **Hard mode** (the author, 2026-11-30): every house of 1100 and every founded throne offers
  Standard, Hard and Very hard on the aims page; the tutorial and a lord inside a kingdom do not.
  Each harder level cuts the player's income and levy (`D.hard`). Measured per house by
  `sim/hard.js` (into `src/data/hard.js`) and, for founded thrones, `sim/difficulty.js`; the page
  shows each level's measured win. The Menu names the level.
- **Portraits** (`FRAME-art` B, §7 as built): high-definition pixel faces with genes; families
  share them; the founder's looks are chosen on the creation screen.
- **The gate's core table** shows survival with and without authority, and wide play's wins,
  beside the win gaps (the author, 2026-11-30: "Sure").
- **Played through the screens:** whole centuries through the real screens, choices at random,
  three starts (the tutorial, Rum, a lord's fief): no errors; the slowest turn 0.33 s; the
  tutorial reaches 1200 and its ending in 200 turns. A save resumes after a reload with the same
  turn, faces and regiments.

## 19. One kind of turn (2026-12-01): step 1 of `FRAME-turn.md`, as built

The author: "I don't like the 2 turns where you can't do anything but the specified actions."
§4's winter court and summer campaign are replaced. As built:

- **Every half-year turn is the same turn.** `turn.js court()` runs every turn: every realm
  decides, cards are answered, and every choice is carried out (taxes, matters, building, walls,
  men-at-arms, marriage, posts, ventures, charters, patronage, vassals, peace, war, war orders,
  the council). The screens offer all of it in either season; nothing on them is gated by season.
- **The year's reckoning stays at the turn of the year (winter):** authority's yearly gain, the
  provinces' loyalty drift, the council's candidates, ageing, loyalty and treachery, and the holy
  wars' winter. Their tuned rates are unchanged.
- **War in either season** (`war.js summer`, now the campaign of every turn). A war fights from
  the turn after it is declared (the levies gather). In winter a siege goes at half pace
  (`D.winterSiege`), an army that marches loses 8% of the men it sends (`D.winterLoss`), a rival
  advances only at 1.5 times the other side's strength (`D.winterNerve`), and a player who gave
  no order stays in winter quarters. Peace is checked every turn; a white peace needs three
  turns with nothing done (`D.whiteIdle`). The pilgrims to Jerusalem come in summer only.
- **The council on judgement** (`council.js judgement`, the rule the rivals' councils already
  used, moved there from `policy.js` without a change). A player's seat with no order works by
  it each turn, pressing no claim and preaching no holy war (those are the ruler's to order). A
  task the player chooses is an order with a goal (`orderDone`): a vassal or province calmed to
  70, a marriage made, a claim pressed, a war over, wealth raised, a province converted, or a
  year for a task with no goal. At the goal it ends, the seat returns to judgement, and the
  report says so. Tasks act every turn, at half the yearly rates they were tuned at.
- **The matters tray.** A matter waits one turn (`D.matters.wait`) for an answer, then its last
  answer is taken and the report says none was given. A kind does not arise again within a year
  (`every`), and each half-year's chance is the one that gives the tuned yearly chance in two
  tries. The bots answer at once, as before.
- **Saves:** version 2. The v1 migration turns the player's standing tasks into orders and makes
  waiting matters due now.

Measured before the full gate (30 centuries a house, 180 runs a style, ±3.7 points), on the
same seeds as the old turn with today's war fix: strategic play won 43.9% (40.0% on the old
turn), blob 8.3% (17.8%), careful 18.3% (18.3%). Strategic play still leads; a winter march's
cost hit the blob hardest. The gate's numbers follow in KILLGATE.

## 20. Armies on the map (2026-12-01): step 2 of `FRAME-turn.md`, as built

The frame's "Step 2 as designed" is what was built (`src/engine/armies.js`); where it differs:

- **The engine.** `campaign()` replaces the abstract summer engagement in `war.js`. Armies are
  raised when a realm is at war (one per ten provinces, rounded up, at most three) and sent home
  with the peace. Each is a share of its realm's men; the first carries the men-at-arms and, in
  a war on another faith, the military orders' knights. All armies march together one province at
  a time, up to two a turn (three for a steppe people's army whose regiments are all horse),
  and stop where a hostile army stands. Hostile armies in one province fight by the old resolver
  (plans, generals, home ground, a capital's last stand, luck); the loser falls back toward its
  capital, or is broken if it cannot. An army alone in an enemy province besieges it, or raids
  it if its side's plan is a raid; in its own occupied province it frees it.
- **One estimate** (`odds`): the screen's odds and every general's choice come from it.
- **Judgement** (`judge`): every rival army, and the player's without an order, meets an invader
  it can beat, falls back on the capital before one it cannot, marches on a holy war's goal or
  the war's target, and keeps winter quarters unless far the stronger. An order (march, hold)
  stands until changed; a march ends in holding where it arrives.
- **Land taken by an ally counts** for its side, and goes back when the war ends unless a won
  peace's terms still wait on it.
- **Supply:** more than two provinces from friendly land, an army loses 3% of its men a turn
  (`D.supplyLoss`); this replaces the thinning with distance (`D.reach`, removed).
- **The map.** Armies are banners in their house's colour with their thousands; yours larger,
  the enemy's edged in red. Tap a province with your army, or Command on the War tab, then tap
  anywhere to march there (the road is drawn, the turns and the odds are given); Hold here, or
  Leave it to the general.

Measured before the gate (30 centuries a house, 180 runs a style, about ±3.7 points): strategic
play won 40.6% (step 1: 43.9%), blob 5.0% (8.3%), careful 16.7% (18.3%). Wars (Sicily and
Byzantium, 15 centuries each): median a year and a half; 5% ran the full five years; 7% of the
player's wars ended in a white peace.

## 21. Research and building slots (2026-12-01): step 3 of `FRAME-turn.md`, as built

`FRAME-turn.md` C1 (approved with the author's numbers) and `FRAME-buildings.md` (its three
defaults taken; SPEC 2026-12-01). The rules are `src/engine/tech.js`; the advances
`src/data/advances.js`, the buildings `src/data/buildings.js`; the history behind who holds what
and from when is `docs/HISTORY.md` §6 (checked 2026-12-01, tertiary). How much each one does is
judgement, tuned.

- **Twenty advances, five a branch** (war, land, trade, learning). Each changes a number a rule
  already resolves: income, levy, growth, trade, research, authority, loyalty, walls in a siege,
  a siege's speed, a type of regiment's edge. A realm holds those its faith and culture held in
  1100 (Latin: the couched lance, the crossbow, stone keeps, three fields; Sunni: the commenda,
  paper, the madrasa, Arabic reckoning; Byzantium: keeps, Greek fire, the schools). Some open
  only from their year (fairs 1125, credit 1130, the trebuchet 1165, the windmill 1180, the
  compass 1187); Greek fire is Byzantium's alone; the madrasa is for Muslim realms.
- **Research points** a half-year come from wealth, the steward's and chaplain's skill, schools,
  monasteries and madrasas, and paper, the schools and translation. An advance costs more for
  each one held, and up to 40% less as the realm's neighbours, married houses and trading
  partners know it; translation is cheaper for the holder of Toledo. One is studied at a time;
  with none chosen the scholars take the cheapest open one (the council's rule: what is left
  alone runs itself). Tuned on 24 centuries: strategic play learns 7.5 in the centuries it lives
  through; rivals 3.5, most of them small.
- **Slots:** two a province, one more at wealth 3 and at 5, one for a capital or hub, at most
  five. Eighteen buildings, ten common and the rest by faith, culture, coast, route or advance
  (the frame's "theme fortress" became the **pronoia grant**: the themes had collapsed by 1100,
  HISTORY §6). One building is begun a turn, paid at court, standing after one to three turns.
  A raid on a province with a silk workshop carries its weavers to the raider's capital, which
  may then build one (Roger II's fleet, Thebes and Corinth, 1147).
- **Growth:** a quiet, loyal, unoccupied province of a realm at peace may rise a level of wealth
  on its own each half-year; mills, granges, irrigation and the land's advances speed it.
- **Rivals** study and build by the same rules, leaning by temperament (`policy.js buildFor`).
- **Saves:** version 3; the migration gives every realm its 1100 advances and every province
  empty slots.
- **Screens:** the province card lists its slots, what stands and what is rising, and in your
  own land what can be raised, with its price, time and effects, or why not. The court's
  Learning box shows what is studied, how far, and every advance by branch.
- **A fix found on the way:** a realm that lost land in a war kept the armies its old size had
  raised; now the last raised folds into the others (`armies.js foldArmies`).

Measured before the gate (20 centuries a house, 360 runs, the top-quarter win): strategic play
won 36.7 ±4.4%, careful 16.7 ±3.4%, blob 4.2 ±1.8%.

## 22. Since step 3 (2026-12-01 to 2026-12-03), as built

Each item was put to the author and taken on his word; the SPEC's dated table quotes him and
gives the numbers. What follows is what the code now does and where it lives. Where it differs
from an earlier section, this section wins.

**The authority core**
- **Spare authority pays** (`tech.js spare`, `D.grow.spare`): a province grows faster by the
  share of its realm's authority that the land leaves unused. Round 12 had found authority worth
  0.4 points of good play's lead over the blob; round 13 measured 10.2.
- **The crown warns before a succession breaks the realm** (`authority.js heirBase`, `shockOf`,
  `successionRisk`, `crownNow`): the crown chip is marked when a death now would break about one
  province or more away, and its sheet shows the heir, the fall in loyalty and the provinces at
  risk. The warning and the rule are one formula. On 230 bot successions it predicted 211
  provinces lost against 234.
- **A child heir gets a regent** (`authority.js`, `D.regency`): under 16, with a grown kinsman, the
  kinsman rules until the heir comes of age; the child's fall in authority is about halved, and
  the regent may take the throne.
- **Good play reads the crown before a war** (`policy.js` part `crown`, `D.crownWar` 0.5): the
  strategic bot declares no war while a succession now would lose half a province or more. The
  bot is held to what the player is shown.

**War and peace**
- **Two turns' rest between wars** (`D.rest` 2) and **a five-year truce** with the realm just
  fought (`D.truce` 10 turns).
- **The war's score buys the terms** (`war.js peaceOffer`, `resolveTerms`): land is priced by its
  share of the loser's wealth, cheaper when held, dearer untouched; a peace decided by the score
  alone may be refused and fought on. Holy wars keep the land each side holds.
- **The loser bargains** (`war.js resolveDemand`, `resolveCounter`; `policy.js yield`,
  `counter`): beaten, the player or a rival gives the terms, buys land back at 15 gold a level of
  wealth, or refuses and fights on, by one rule. Against the player a rival's offer comes on a
  card.
- **Diplomacy** (`pacts.js`, the Envoys page): alliances (each joins when the other is attacked)
  and pacts of peace (no war for ten years), offered, accepted and broken by rivals by the rule
  the player uses, with each neighbour's attitude shown.

**Holy war** (`FRAME-holywar.md`, "The election and the host")
- **The faith elects its leader** (`holywar.js holyCall`, `voteFor`, `holyElect`): the four
  greatest houses of the faith vote among themselves and the two best soldiers beyond them,
  weighed by influence. The player, if one of the four, votes on a card; if chosen, leads.
- **A contingent leaves home** (`armies.js muster`): a realm that answers sends its share as an
  army of its own to the host, and fights its other wars with what is left.

**The economy**
- **Trade is an investment** (`trade.js`, `routes.js`): a post grows through three levels (post,
  fondaco, quarter); a route takes ships or caravans at two levels. Swayed land counts 1/8 in
  Legacy (1/4 until 2026-12-03; held land 1, bound 1/3).
- **Wealth's upper levels cost more** (`D.buildSteep` 0.5): levels 4, 5 and 6 cost 36, 60 and 90.

**The court**
- **27 kinds of matter**, drawn from the realm as it stands, each capped to a few a century; some
  answers seed a later matter (`matters.js`). Councillors are younger when chosen and die from 60.

**Difficulty**
- **A floor of 10% and a ceiling of 35%** for strategic play on every house's standard start
  (`D.houseCeil`, `sim/hard.js`, `src/data/hard.js`). A house over the ceiling is cut; Sicily
  outside the tutorial is sized to 30% (`D.standardWin`). Founded thrones are sized by
  `sim/difficulty.js` and described in words on the creation screen; the floor and ceiling do not
  bind them.
- **Jerusalem** reaches the floor through its besieged capital counting in the talks and more
  armed pilgrims.

**Screens**
- **The ledger** (Houses): every house compared on pages (standing, land, armies, wealth and
  trade, faith and influence), sortable, the player's row marked; the fifth page is the envoys.
- **The chronicle** (Family): each reign, newest first, with the realm as its ruler died and the
  reign's main events.
- **Saves in the player's account** (`src/ui/cloud.js`): the embed build, published as a private
  page, keeps its autosave and three slots in the player's account. Saves are at version 7.

**Phase 1's exit, as of round 16** (`KILLGATE.md` R16; §13's table is superseded)

| Claim | Pass | Round 16 |
|---|---|---|
| Crusades a century | 2 to 5 on most seeds | 3.68; 2 to 5 in 88.3% of runs: **passes** (42% in round 13, before the pacing) |
| Jihads a century | 2 to 5 on most seeds | 2.98; 2 to 5 in 75.7%: **passes** |
| Each answer to a call best on some seeds | yes | 24 to 26% each, pooled: **passes** |
| Patronage pays on the latin frontier | yes | inside the noise on all four latin houses |
| Building pays inside good play | yes | −10.2 ±1.5 taken away: **passes** |
| War pays inside good play | yes | −7.2 ±1.4 taken away: **passes**, and now on Byzantium too (−12; +18 in round 15, before good play took the trade road) |
| The author installs it on a phone | yes | **passes**: "Phone install works." (the author, 2026-12-03) |

## 23. Phase 2 (from 2026-12-03), as built

**The map's modes.** The map now has the seven modes of §3's screen table: Realms (held),
Bound, Influence, War, Trade, Faith, Zeal. The three new ones read `view().lens`, which the
engine fills (`game.js lens`); the screen computes no number.
- **Bound** shows blocs. Your vassals are drawn in your colour, or in a warning shade when their
  loyalty is under the level at which a vassal will not march with its liege (`D.boundDefend`).
  Every realm bound to another is drawn in a pale shade of its topmost liege. Realms tied to you
  by marriage are drawn faintly; free realms are plain.
- **Influence** shows who sways each province from outside it: the leading outsider's colour,
  deeper with its share (the same contested shares that count in Legacy, `trade.js influence`).
  A realm's sway over its own land is left out, so the mode does not repeat the Realms map. A
  province where two outsiders each hold a third or more is ringed as contested.
- **Zeal** shows the Latin and Sunni lands, deeper as each pool nears the 50 a call needs
  (`D.zealCall`). The legend gives each pool and, after a call, the year before which the faith
  may not call again. A holy war's goal is marked.
- The mode chips wrap into two rows at phone width, so none is hidden behind a scroll.

**The crown's cards** (`docs/FRAME-crown.md`, approved 2026-12-03: "Approved!"). Built as framed,
in `authority.js`:
- **Succession.** When the player's ruler dies, the new ruler and authority are set at once, but
  the shock waits on a card answered as the next half-year begins. Rivals answer the same choice
  on the spot by their policy (`policy.js decide.heir`). `landShock` carries out the answer:
  buying the oaths halves the shock in each province paid for (5 gold a level, the likeliest to
  rise first); granting to kin gives every province more likely than not to rise to one realm
  bound at loyalty 60, and uses up a kinsman; riding the realm meets the risings with the whole
  army, each put down adding 2 authority, and stills the realm's armies for a half-year if any
  rose.
- **A quiet succession** (the author, 2026-12-04). When no province could rise, the three roads
  would end alike (70% of succession cards in round 15), so the crown card is not raised: the
  shock lands at once and a reign card offers one boon, free: a crowning feast (+3 authority),
  charters for the lords (+10 loyalty in every province) or the old ruler's hoard (a
  half-year of the land's dues in gold). Rivals take one by their policy (`decide.reign`: the
  feast when authority is within 5 of the load, charters when two provinces sit within 10 of
  the line where they rise, else the hoard). `crownBoon` in `authority.js`; sizes in
  `D.reign`, first guesses.
- **Revolt.** The winter's risings in the player's land wait on one card; the provinces are
  marked in revolt until it is answered. `meet` carries out the answer for the player and every
  rival: put down (as before), treat (5 gold a level, loyalty +15, 2 authority in all; the army
  meets what the gold does not cover) or release (each a realm bound at loyalty 50).
- **One change to the old rule.** A succession used to run the whole world's revolt pass, so every
  death anywhere gave every realm another chance to revolt (about 150 extra passes a century
  beside the 100 winters). It now tests only the realm that changed hands and the realms bound to
  it, which is what the code's comment always said. Without this the player would get a revolt
  card whenever any ruler in the world died.
- **Good play's judgement.** At a succession it takes the road expected to lose the least land, a
  granted province counting two thirds of one and 40 gold as one. With provinces rising it puts
  them down when the army can meet them all, treats when the gold covers it with 15 kept back, and
  releases them when the army would lose more than twice what it holds.
- **Measured** in the gate's "THE CROWN'S CARDS" table (each answer forced, as the holy-war
  answers are) and in `gate:check` (each forced answer changes the end state). Twelve strategic
  centuries before the gate: 3.8 succession cards and 2.7 revolt cards a run. Good play rode the
  realm at 40 of 46 successions and put down every revolt.

## 24. Phase 2, the rest (2026-12-05 to 2026-12-07), as built

Everything below came from the author's three centuries on the phone (Hungary, León and Castile,
Norway). Each has a SPEC row with his words and the numbers; this section says where it lives.

**The century in one sitting** (`docs/FRAME-century.md`, as he revised it). "Wait a year"
(matters never lapse while waiting; a pact offer stays a card), the realm sheet behind the crown
in the top bar, the century's tally, and an end screen with the chronicle, the houses and the
saves still open. A century took him about 30 minutes, so yearly turns were not needed.

**Pages within tabs.** The court has four pages (Matters, Council, Learning, Plan and taxes),
Trade three (Routes, Posts, Influence), the Houses tab the ledger's four and Envoys, the Family
tab the family and the chronicle. Measured then at 390 px: the court's first page 1.0 screens
(4.8 before), trade 1.1 (4.6), envoys 2.1 (6.8).

**The second map** (`docs/FRAME-map2.md`, "Fill and split"). 199 provinces and 101 realms (122
and 60 before): 54 provinces on land that was grey, each with the realm that held it in 1100,
and 23 large provinces split. `tools/build-map.mjs` and `src/data/era1100.js`.

**War pace** (`docs/FRAME-pace.md`, "Both"). A realm at war or crowned within two years may refuse
an ally's call or a liege's summons at no cost. War-weariness (0 to 1) slows the levy's refill and
lowers every province's loyalty aim; good play starts no war past a set weariness.

**The family, the laws and deals** (`docs/FRAME-envoys.md`, approved in three steps).
- Laws (`laws.js`): each realm starts with its custom of 1100 (partition, seniority, designation,
  the eldest son), changeable once a reign at a cost; leaving an old custom needs the crown's
  hold. Partition gives at most two shares, each a realm bound to the heir.
- The family's acts (`family.js`): marry a child, a tutor, land to a grown son, the second army,
  the church. Children have abilities from birth.
- Deals between houses without dice (`deals.js`): gold, tribute, a province, a child's marriage,
  a pact, a small house bending the knee; the house sheet says whether they would accept and how
  much more they want. Gold and tribute on sliders that open at the passing amount. Deals are
  carried out before any house spends; tribute is paid in summer.

**Rivals as their history leans.** Each great house has its own weighted list of two to four of
the six temperaments (`era1100.js STYLES`), redrawn at every succession and tilted by the new
ruler's abilities.

**After the León and Castile century.** The court opens with the house's notices (an old or ill
ruler, a child heir, a succession that would break provinces away, children with no tutor);
vassals take half the shock at a succession and hold their homage for five years; a usurping
regent starts as a grown heir; a new post shows what it would bring and its payback; the
half-year's gold is shown in the top bar with each line in the treasury.

**After the Norway century** (`281898b`).
- Reach (`world.js reachOf`, `D.reach`): envoys, pacts, deals, marriages and binding reach any
  house with land within 4 days' road of the realm's land, its vassals' or its trading posts;
  war reaches 2. The map has a Reach mode.
- Posts down the routes (`trade.js canPost`, `D.postAlong`): a post at level 2 opens every hub on
  the routes through it.
- Mercenaries keep a third of the treasury (`D.mercKeepShare`).
- Cultures: name lists for all 26, troops for the Norse, Finns, Balts and Alans, Turcopoles only
  in the Levant, and Norse, Celtic and pagan-north dress in the portraits.

**Measurement.** Rounds 18 to 20 were started and stopped as the rules moved (KILLGATE R18-R20);
round 21, on `281898b`, is the first full measurement since round 17. Phase 2's exit (the
author plays a century on a phone and says what is wrong) is met three times over. Phase 3 is
framed in `docs/FRAME-phase3.md`.

## 25. A ruler taken in battle (2026-12-10), as built

`docs/FRAME-captive.md` (approved 2026-12-09), built in `src/engine/captive.js`, in the one
engine, so in both eras. A ruler leading in person in a lost battle is taken 6% of the time
(besides the 4% death); a son leading the second army the same. A captive stays ruler, loses 2
authority a half-year, cannot lead, marry or father children. Three matters carry the rest, for
the player and every rival alike: the captor's (`captive`: ransom, land or keep), the captive
realm's (`ransom`: pay, instalments, cede, crown the heir after four years, leave him) and a
missed instalment's (`owed`). Bohemond starts 1100 a prisoner of the Danishmends. The screens:
the house's notices and the Family page say who is held, by whom, since when and what is asked;
the chronicle says who was set aside or died a prisoner. With capture switched off the golden
set ends byte-identical to round 21; with it on, the golden set was re-written and the gate is
re-run (KILLGATE, round 22).
