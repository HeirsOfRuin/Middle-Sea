# Frame: battle orders (approved 2026-11-29)

Approved as recommended (the author: "Yes to your battle recommendations"): four plans
in a circle; the ruler or the marshal leads, the ruler for a bonus and a risk of death.

The author, after the second playtest (2026-11-29): "Battles could include more input."
The approved design already settled the shape (SPEC, 2026-11-28): "a battle is three or
four orders on one resolver, with no tactical grid."

**Built (2026-11-29).** `war.js` (`BEATS`, `planOf`, `generalOf`) and the War tab. As built:
in a battle, a pitched battle beats a siege and a raid and loses to holding ground; a battle is
fought only when either side plans a pitched one. Without a battle a siege digs in (×1.4), a
raid plunders gold and loyalty and takes no ground (half again from a side that holds), a
defender's counter-raid plunders the attacker's nearest land (half against a siege). Every realm
gives its plans as war orders with its winter decisions; a war with no order fights a pitched
battle. A captain leads at martial 4 and only a ruler in person risks death. Measured:
`sim/plans.js` and KILLGATE round 6.

## 1. What exists

Each summer, each war has one engagement: the stronger side marches on a province of
the other. The player sets where to strike, how much to send, and press or hold
(built 2026-11-29). The battle itself is one roll of strength, generals, home ground,
a capital's last stand and luck.

## 2. Proposal: a battle plan each summer

Before each summer's battle, the player picks one of four plans for each war. Each
side's plan is chosen at the same moment, neither seeing the other's (rivals pick by
temperament). The plans beat each other in a circle, and each depends on the army and
the ground:

| Plan | Good against | Weak against | Needs |
|---|---|---|---|
| **Pitched battle**: meet them in the field | a siege (catches the besieger in its lines) | holding a strong place | more men than the enemy |
| **Hold strong ground**: wait for them to attack | a pitched battle (they break on you) | a siege (you watch your land taken) | walls or hills; better on your own ground |
| **Raid and harry**: burn the land, avoid battle | holding (they sit while you plunder) | a pitched battle (caught strung out) | horsemen (steppe and Turkish armies), or a marshal of 6+ |
| **Siege**: dig in before a town | raiding (the town falls while they ride) | a pitched battle | time and gold |

What each plan does to the numbers (strength, losses, siege progress, gold taken) is
shown before choosing. Chance moves the numbers; it never decides which plan beats
which.

The **report** then tells the story in one line and an icon: "You held the ridge at
Naples; their charge broke. 1,200 of theirs fell, 300 of yours."

A **scouted** enemy (the marshal's task, `FRAME-council.md`) shows the plan it favours.

## 3. What it must not do

- No plan may be best on most seeds, or best whatever the enemy picks.
- A summer with no battle (no army in reach) asks for no plan.
- Four plans, one tap a war a summer: the summer stays quick.

## 4. Questions for the author (the default if unanswered)

1. Four plans in a circle, as above? *(Default: yes.)*
2. Should the ruler lead the army in person for a bonus and a risk of death?
   *(Default: yes, as part of the council's marshal: the ruler or the marshal leads.)*
