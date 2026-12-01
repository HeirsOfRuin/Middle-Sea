# Frame: building slots, special buildings, and development that grows

For the author's approval. Nothing here is built. It is step 3 of `FRAME-turn.md`, built with
research, because several buildings are unlocked by advances.

The author, 2026-12-01: "And I think we build more building types, like CK3 or [EU4] where
each province gets between 2 and 5 building slots for special buildings (some cultural, but
also I like the idea of building up the development level like we currently do to increase
income, pop growth, levy growth, etc."

## The problem with what exists

A province has two things you can build up: **wealth** (development, 1 to 6, `D.devMax`) and
**walls** (0 to 4). Wealth gives income, levy and Legacy. Walls slow sieges. That is the whole
of building. Every realm builds the same two things, and a province of Sicily grows exactly as
one of Hungary does. There is also no growth of its own: a province's wealth only rises when
gold is spent on it.

## The design rule

Development stays the backbone that everything grows from. Slots are where a province becomes
particular. A building is a choice between real uses of a slot, and never a box ticked
because it is there.

## Proposal

**1. Development, as now, and growing.** Wealth stays one number per province, bought with
gold as today, driving income and levy. New: it also **grows on its own**, slowly, in a
province at peace, loyal and not occupied. Some buildings and advances speed this up; war,
siege and revolt set it back. This is the population growth you asked for, without a second
number to track. The rate is tuned so that a quiet realm's land gains about one level in a
century without spending.

**2. Slots: two to five per province.** Two slots, one more at wealth 3 and another at 5, and
one more for a capital or a trade hub, to at most five. Raising wealth opens slots, which ties
the two systems together.

**3. Buildings.** Each slot holds one building. A building has a cost, a few turns to build,
an upkeep, and one or two effects. Every effect is a number the engine already resolves or
that research brings: income, levy, men-at-arms slots, authority, the province's loyalty, its
growth, siege defence, or research points.

**About 18 kinds.** Ten common to all, the rest tied to a faith, a culture or an advance.
**All of the history here is from memory and unchecked**; it goes into `docs/HISTORY.md` with
sources before it shapes a number.

| Building | Who | Effect (one or two) |
|---|---|---|
| Market | all | income |
| Mill | all | growth; income with the windmill advance |
| Muster field | all | levy |
| Stables | all | a men-at-arms slot for horse; cavalry cost less |
| Keep (needs the stone keep advance) | all | siege defence; the province's loyalty |
| Harbour (coast) | all | trade income; a sea crossing for armies |
| Church / mosque | all, by faith | the province's loyalty; authority |
| Monastery | Christian | growth (clearing land); research |
| School (needs the learning advance) | all | research |
| Granary | all | growth; a siege lasts longer |
| Cistercian grange | Latin | growth, strongly, in poor land |
| Cathedral school | Latin | research; authority |
| Silk workshop | Byzantium's Greek land | income, strongly |
| Theme fortress | Greek | levy; siege defence |
| Madrasa | Sunni | research; the loyalty of Muslim land |
| Caravanserai | Muslim | trade income on a route |
| Irrigation works | Andalusi, Egyptian, Arab | growth |
| Horse pastures | Turkic, Cuman | levy of horse; light horse cheaper |

**4. Rivals build by the same rules** (rule 7). Each temperament has a building taste,
measured like every policy part.

## Worked example

Palermo is wealth 4 and a hub, so it has four slots: two to start, one at wealth 3, one for the
hub. It holds a market and a harbour. With one slot free, the choice is a madrasa (research, and
the loyalty of Palermo's Muslim townsmen) or a muster field (levy for the war on Capua). The
madrasa needs a Sunni realm, so Roger cannot build it. His choice is between the muster field,
a granary and a cathedral school, each shown with its cost and its numbers.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| No building is best everywhere | each building forbidden in turn (ablation), strategic play | each changes the end state; none is best on most houses |
| Growth matters without spending | runs with growth off against on | a measurable share of a quiet realm's income by 1200 |
| Slots are a choice | a bot taking the first free building against one choosing by need | the chooser wins more |
| Cultural buildings are not a decided edge | the houses' win rates with their own buildings against common ones only | no house moves more than a few points |

## Questions for the author (the default if unanswered)

1. Development stays one number that also grows on its own (not three numbers as in EU4)?
   *(Default: one number. Three is more to track on a phone for little gain.)*
2. Slots: two, one more at wealth 3 and 5, one for a capital or hub, at most five? *(Default:
   yes.)*
3. About 18 kinds as above, built with research in step 3? *(Default: yes.)*

## Status

Proposed 2026-12-01. The author answered the round-10 questions and left these three
unanswered after being told they would be built on the defaults; the defaults were taken
(SPEC 2026-12-01) and are his to change. Built as step 3: `docs/DESIGN.md` §21 says how.
The frame's "theme fortress" became the pronoia grant (HISTORY §6).
