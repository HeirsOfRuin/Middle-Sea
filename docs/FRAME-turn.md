# Frame: one kind of turn, armies on the map, research, a council that runs itself

**Approved 2026-12-01, with three changes.** The author: "Go with defaults, except armies move
up to 2 provinces a turn and 3 of just cavalry. Also 5 techs per branch, and an average of 7
[techs] learned over a century." So: A1, B1, C1, D1 and E as recommended; an army moves up to
**two** provinces a turn, an army of cavalry alone up to **three**; research has **five
advances in each of the four branches** (20 in all), and a realm learns **about seven** in a
century on average. Question 5 (one army per ten provinces held, at most three) taken at its
default. The same message asked for more kinds of building: `docs/FRAME-buildings.md`.

The author, 2026-12-01: "I want to change the turn structure. I don't like the 2 turns where
you can't do anything but the specified actions. I like a more CK3 or Knights of Honour feel,
mixed with risk or civ battles/tech research. I want the council to not feel like a pain to
always have to remember not to forget to change if I need certain actions more than others,
but that's tough to do, even CK3 suffers there."

## The problem with what exists

- **Two kinds of turn, each a fixed menu.** A year is two turns (`D.turns` 200 for the
  century). Winter is the court: matters, council, money, declaring war. Summer is the
  campaign: each war gets one engagement, chosen from four plans. You cannot build in
  summer or move troops in winter. The rule comes from the original pitch (SPEC "Per-turn
  decision"), and in play it reads as a form to fill in, not a realm to run.
- **War has no map.** A war is a single abstract fight each summer at one province the
  general picks. There are no armies on the map, so you cannot choose where to strike or
  defend, split forces, or cut off a siege. The battle plans (`FRAME-battle`) are the only
  choice inside a war.
- **There is no research.** A realm in 1200 fights and earns as it did in 1100, except for
  what it has built.
- **The council asks to be re-checked.** A task (calm a vassal, settle a province) stays set
  until you change it, including after its job is done. Forget it and the seat works on
  nothing. The rival councils don't have this problem: they choose each winter by judgement
  (`policy.js councilChoice`).

## The design rule

Every turn is the same turn, and in it you can do anything the realm can do. The season
changes the conditions, never the menu. What you leave alone runs itself sensibly, so
attention goes where you choose to spend it.

## Options

### A. The clock

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| **A1. Open half-years** | Keep two turns a year. Each turn is the full turn: map, court, council, research, money. Winter is weather: armies in the field lose men to attrition, sieges go slower, and the court's matters come mostly then. | Small. The engine's half-year clock, the measured rates and the 200-turn century all stay. | **Recommended** |
| A2. Seasons | Four open turns a year. A finer campaign, but 400 turns a century. | Every rate is re-tuned, and an hour's play covers half as many years. | No |
| A3. Real time with pause | Days tick, pause any time (CK3, Knights of Honor). | A rewrite of the engine and of every instrument. Fiddly to play by touch on a phone. The bots that measure the game must then play in ticks. | No: the most CK3-like, but wrong for phone and offline |

### B. Armies on the map (the Risk/Civ part)

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| **B1. Armies are pieces** | Each realm has one to three armies, each led by someone (the ruler, the marshal, a grown son, an order's master). An army stands in a province and moves up to two provinces a turn, three for an army of cavalry alone (the author's numbers). Moving into an enemy province with no army starts a siege. Two hostile armies in one province fight a battle. Before you commit, the odds are shown as Civ shows them ("you are favoured, about 2 to 1"), and the four battle plans stay as the order you give. A big army in a poor province, or anywhere in winter, loses men to supply. | **Large.** The summer engagement in `war.js` is replaced. The bots need to move armies. The gate is rebuilt and every war number is measured again. | **Recommended**: it is the change that makes war a game |
| B2. Fronts, not pieces | Keep the abstract war, but let the player pick the target and split men between fronts. | Medium. | Only if B1 is too much for now |

War declaration, allies, holy war, terms and the white-peace rule (as fixed today) carry over.
A war is still won by the lead in land and battles. Levies are raised where the land is and
take a turn to gather, so a surprise attack is real.

### C. Research

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| **C1. A small tree, spread by contact** | Twenty advances, five in each of four branches (war, land, trade, learning); a realm learns about seven in a century on average (the author's numbers). Research points come from wealth, the steward's and the chaplain's skill, and hubs held. An advance a neighbour or a trading partner already has costs less, as in CK3: ideas move along borders and trade routes. Each advance changes numbers in the engine, and every advance is measured like a policy part. | Medium. A new system with its own data table and its own gate table. | **Recommended** |
| C2. Civ-style tree | Larger, with free choice and no spread. | It ignores how ideas moved in the period, and it is easy to make one line best. | No |

Candidate advances, **all from memory and unchecked**, to go into `docs/HISTORY.md` before
they shape a number:
- **War:** the crossbow; stone keeps; the counterweight trebuchet (late in the century).
- **Land:** the heavy plough and three-field rotation spreading east; the post windmill
  (1180s).
- **Trade:** the commenda partnership; paper (al-Andalus, 1150s); the mariner's compass in
  the west (c. 1190).
- **Learning:** the schools that became universities (Bologna, Paris); the madrasa;
  translation from Arabic (Toledo).

Some start held by some realms. For example, Byzantium and the Fatimids start with the
schools, and Byzantium with Greek fire as a war advance only it can hold.

### D. The council

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| **D1. Judgement, and orders that end themselves** | By default each councillor acts on their own judgement, using the same rule the rival councils use: the steward settles the most restless province, or collects when all is calm; the chancellor calms a wavering vassal, or courts a match. You can give an order instead, and every order has an end: "settle Calabria until it is loyal", "court Hungary until a marriage", "lead the army until the war ends". When the end is met, the councillor goes back to judgement and the turn's report says so in one line. | Small. The judgement rule exists already (`councilChoice`). | **Recommended** |
| D2. One dial | A single realm priority (grow, hold, enrich, faith) that steers all four seats. | Small, but it takes away the choice within a seat. | Could sit on top of D1 later |

This is the fix CK3 lacks. A task cannot sit forgotten, because a councillor always
either works on something with a reason or works to an order that ends by itself.

### E. Matters and cards

Matters stop being a gate. They come to a tray marked on the screen. Each matter has a few
turns to be answered, and after that its default answer is taken (the same default the bots
measure). Only a succession, a holy war call with its deadline, and the terms of a peace stop
the turn.

## Worked example (Sicily, autumn 1101, with A1, B1, C1 and D1)

The turn opens on the map. Count Roger's army of 4,000 stands at Palermo. His son's army of
1,500 is in Calabria. The tray shows two matters: a marriage offer from Barcelona, and
Hammadid ships seen off Mahdia. The research bar reads "Crossbow: 3 turns (half price:
Genoa, your trading partner, has it)".

You move Roger's army to Calabria to join his son. You send the steward to settle Syracuse
"until loyal", and leave the other three councillors on judgement. You accept the marriage
and end the turn. Elapsed: five taps, all chosen, none of them required.

Winter 1102: Capua declares war. Its army of 3,000 enters Calabria and meets your joined
army. The odds are shown, about 2 to 1 for you on strong ground, and you choose to hold. You
win. Next turn you march on Capua's town. The siege report reads "40% this turn; winter
slows it". Two turns later Capua sues for peace. The steward's line: "Syracuse is loyal; the
Chamberlain returns to his own judgement (collecting)."

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| A turn offers real choices without demanding them | decisions per turn in the bot batch: turns with nothing worth doing; turns with more than six things demanded | the first under 15% of turns; the second under 5% |
| Strategic play still beats timid and blob play (the author's rule) | the gate's AUTHOR'S RULE table, rebuilt on armies | holds on most houses |
| Authority is still the core | THE CORE table | authority still carries a real share of the lead (today 10 points) |
| A council on judgement is a sound default | bots with judgement councils against bots with well-chosen orders | orders win, but judgement loses no more than about 3 points of win rate: forgetting the council is never ruinous |
| No research branch is best on most seeds | ablation of each branch, as policy parts | each best on some houses, none best on most |
| Armies are a choice, not a chore | a bot that sends all its men as one army against one that splits them; a bot that defends against one that does not | each wins on some seeds |
| Wars stay decided (today's fix) | the war-length table (`tools/_wars.mjs`, to become an instrument) | most wars over within two years; few ended by the clock |

## Cost and order of building, if approved

This reopens the engine. The gate, the golden set and the Hard-mode sizing are all measured
again at the end.

1. **The open turn and the council (A1, D1, E).** It answers the complaint directly and
   costs least. After it, the playable build no longer has two kinds of turn.
2. **Armies on the map (B1).** The largest step. The bots learn to move first, then the
   screens. The 390 px map shows armies as banners. You tap a banner, tap a province, and see
   the odds.
3. **Research (C1).** The advances are checked against sources, then built and measured.

Each step ends with a playable build, its measurements, and a commit.

## Questions for the author (the default if unanswered)

1. The clock: open half-years (A1)? *(Default: yes.)*
2. Armies as pieces on the map (B1), accepting a rebuilt war and gate? *(Default: yes.)*
3. Research as a small tree that spreads by contact (C1)? *(Default: yes.)*
4. The council on judgement, with orders that end themselves (D1)? *(Default: yes.)*
5. How many armies a realm may field: up to three (a small realm one)? *(Default: one per
   ten provinces held, rounded up, at most three.)*

## Step 2 as designed (2026-12-01): the rules armies follow

B1 was approved in outline. These are its working rules, written before the build so the
gate can test them; DESIGN gets the as-built section.

- **Armies are raised by war.** At peace the levy is at home and nothing stands on the map. On
  the turn a war begins, each realm in it musters its armies: one per ten provinces, rounded
  up, at most three. The first musters at the capital, the others at the provinces nearest the
  enemy. When the realm's last war ends, they go home.
- **An army is a share of the realm's men.** The shares of all a realm's armies sum to what it
  commits (as `D.commit` today). Losses, refills and mercenaries move the realm's men, and every
  army moves with them, so the economy's rules stay as they are. The men-at-arms march with the
  first army; the military orders' knights join whichever army fights another faith.
- **Moving.** Each turn an army has a destination and moves up to two provinces along the
  shortest road (sea lanes included), three if it is horse alone. It stops on entering a
  province where a hostile army stands. All armies move one step at a time together, so
  neither side moves first.
- **Battles.** Hostile armies in one province fight: every army of each side present, with the
  side's battle plan, the best general present, home ground for the side that owns the province,
  a capital's last stand, and luck, by the same resolver as today. The loser retreats one
  province toward its capital. A battle won counts `D.battleScore` toward the war.
- **Sieges.** An army in an enemy province with no hostile army there besieges it (or raids, if
  that is its plan), by today's siege rule with that army's strength. An army in its own
  occupied province frees it.
- **Supply.** An army loses men in winter if it moves (`D.winterLoss`), and a little every turn
  it spends more than two provinces from its own or an ally's land (`D.supplyLoss`). This
  replaces today's thinning with distance (`D.reach`).
- **The odds.** One function gives a battle's expected strength on each side. The screen shows
  it before you move ("you are favoured, about 2 to 1"), and the bots decide from the same
  function.
- **Judgement, as with the council.** An army with no order from you moves by its general's
  judgement, the rule the rivals' armies follow: strike the war's target; meet an invader it
  can beat; fall back on a walled town before one it cannot; keep winter quarters unless far
  the stronger. An order (march here, hold here) stands until it is reached or changed.
- **Holy war.** Each realm that answers sends an army of its share. It marches to the goal and
  takes as long as the road does.
- **Built in three parts:** the engine and the rivals' judgement, measured against today's war;
  then the map screen (banners, tap to move, the odds); then the gate, and the tuning that
  brings strategic play back toward about 30%.

## Status

Approved 2026-12-01 with the changes above. Step 1 under way.
