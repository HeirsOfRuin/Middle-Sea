# Frame: the succession and revolt cards

For the author's approval before building. DESIGN §5 lists them among Phase 2's screens ("cards
that stop the year: a succession: the new ruler, the authority inherited, and what is wavering;
a revolt"). Phase 2's exit is the author playing a century with them.

## The problem with what exists

A succession and a revolt are decided entirely by the rules, in the same half-year, with nothing
asked of the player:
- **Succession** (`authority.js succeed`): the heir's authority is set and every province loses
  loyalty by the shock: 12, plus 25 for each point the load runs over 0.7 of the heir's
  authority. Every province under 25 loyalty may rise. The army puts down a rising if it is 1.2
  times the rebels (at war only 0.4 of the army counts); if not, the province breaks away.
- **Revolt** (`revolts`, every winter): the same test, on any province under 25 loyalty.

The crown already warns before a succession (DESIGN §22): it names the provinces that would rise
and how many the army could hold. The player can see it coming but, once the ruler dies, can do
nothing about it. Round 14: strategic play has 3.35 successions a run and cracks at 15.3% of
them, losing 0.79 provinces each; it meets 5.94 revolts a run.

## The design rule

When the crown is tested, the player chooses how to meet it: with gold, with land or with the
sword. Each road costs something real, and each is best on some seeds. The rivals answer the
same card by their policy (one rule for every realm).

## Options

**The succession card** stops the year after the ruler dies, before the shock lands. It shows
the heir, the authority they start with, the shock, and each province that would rise, with its
chance. One answer covers the whole realm:

| Answer | What it does | Cost |
|---|---|---|
| **Buy the oaths** | Each province paid for takes half the shock; the dearest risk is paid first, as far as the gold goes | 5 gold for each level of the province's wealth |
| **Grant to kin** | The provinces more likely than not to rise go to a kinsman as one realm bound to you, loyalty 60; they do not rise | Land: they count 1/3 in Legacy, not 1. Needs a living kinsman (one fewer after) |
| **Ride the realm** | The shock lands as now; the whole army meets the risings, at war too (1.0 of it, not 0.4); each rising put down gives the new ruler 2 authority instead of costing 1 | Men: 0.3 of the rebels for each rising met, as now; armies in the field stand still for the half-year |

**The revolt card** stops the year when a province of yours rises outside a succession. It
lists every province rising that half-year, with the rebels and your army against them. One
answer covers them all; the provinces are held "in revolt" (no taxes, no levy) until it is
carried out at the start of the next half-year:

| Answer | What it does | Cost |
|---|---|---|
| **Put it down** | As now: the army meets each rising; one it cannot meet breaks away | Men (0.3 of the rebels) and 1 authority for each put down |
| **Treat with them** | No fighting: each province's loyalty rises by 15 and the rising ends | 5 gold for each level of wealth, and 2 authority in all (a concession is seen) |
| **Release them** | Each rising province leaves as a realm bound to you, loyalty 50, as the Release order does now | Land: 1/3 in Legacy, not 1; no men or authority lost |

Not recommended:
- **A card for every province.** Strategic play meets about six risings a run, sometimes three
  in one winter; one answer a card keeps it to a few cards a century.
- **An informational card ("The king is dead", then Continue).** The author: a turn is never a
  couple of buttons and "next".

The prices (5 gold a level, 2 authority, loyalty 60 and 50) are first guesses, to be tuned with
the gate so that each answer is best on some seeds and none on most.

## Worked example

Hungary, seed 6, under strategic play: winter 1167. The king dies. Authority was 92 and the load
85, over eleven provinces. The heir, a son of 15, starts on 56 authority with a regent, so the
load is 1.5 times his authority and the shock is 32. Hungary is defending a war against
Pereyaslavl, so only 0.4 of the army counts against risings. Nine provinces could rise: Sweden 89%, Denmark
83%, Volhynia 75%, Galicia 62%, Pomerania 50%, Krakow 49%, Greater Poland 23%, Slavonia 12% and
Transylvania 4%. That is about 4.5 risings, of which the army of 40 thousand could hold all but
about 3. The treasury holds 15 gold; there are two kinsmen.

Today: the shock lands and six provinces break away.

With the card:
- **Buy the oaths**: 15 gold buys half the shock for one or two of them (Sweden first). Not
  enough gold: about four still go.
- **Grant to kin**: Sweden, Denmark, Volhynia and Galicia go to a kinsman as one bound realm. The
  rest take the shock and about one rises. Seven provinces held, four bound, none lost.
- **Ride the realm**: the whole army meets the risings. About 4.5 rise and the army, now 40 not
  16, can meet most of them; perhaps one breaks away, and the young king gains about 7 authority
  for the three or four put down. The armies facing Pereyaslavl stand still for the half-year.

Each road is better than today, which is the point of a choice: grant to kin holds the most land
for Legacy, riding the realm keeps the land and builds the young king's authority but risks the war, and
buying the oaths would have been best with 100 gold in the treasury.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| Each answer to each card is best on some seeds | paired forced answers, as the holy-war answers (`sim/gate.js`) | each best on 15% or more of seeds; none on most |
| The bot's judgement is not beaten by one forced answer | the same | no forced answer ahead past the noise on Legacy |
| Over-reach still cracks | Claim 2 | a load over 1.25 of the heir's authority loses land at 30% or more of rival successions (47% in round 14) |
| The floor and the ceiling hold | the gate | strategic play 10% to 35% on every house |
| Cards stay few | count per run | 10 or fewer succession and revolt cards a century, under strategic play |

## Addition: the quiet succession (2026-12-04)

Round 15 counted 196 succession cards over 60 strategic centuries: 137 (70%) had no province with
any chance to rise, so every answer ended alike. The author: "I guess, but I also think having the
chance to get some small boost when you succeed into the throne would be helpful. So maybe when
it's not at risk, the bonuses or the card is different". Offered a free pick of three, a priced
pick, a boon tied to the heir's skill, or the Church's crowning, the author chose the free pick of
three.

When no province could rise (`riskWith(...).rise` is 0), the crown card is not raised. The
shock lands at once, and a **reign card** offers one boon:

| Boon | What it gives |
|---|---|
| **A crowning feast** | the new ruler's authority +3 |
| **Charters for the lords** | loyalty +10 in every province |
| **The old ruler's hoard** | a half-year of the land's dues, in gold |

Rivals take one by the same rule as good play. The sizes are first guesses. The gate measures
each boon forced, as it measures the other answers: each should be best on 15% or more of seeds,
none on most, and none ahead of judged play past the noise.

Measured in round 17 (KILLGATE R17, 200 seeds a house, 18 arms): all three pass. Pooled, the feast
is best on 30% of seeds, the charters on 32%, the hoard on 38% (no house under 27%, none over
42%); forced minus judged Legacy is −0.02, −0.03 and 0.00, all inside the noise. 67% of good
play's successions are quiet, and crown cards fall from 3.24 to 1.08 a run.

## Status

Approved by the author on 2026-12-03 ("Approved!") and built as written (DESIGN §23). One change
was made to the old rule: a succession's revolt pass now covers only the realm that changed hands
and the realms bound to it, not the whole world. Round 15 measures it.
