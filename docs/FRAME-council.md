# Frame: the council (approved 2026-11-29)

Approved with: four seats as below; a disloyal councillor can work against the realm,
(the author) "Whether for an internal or external faction": a plot at home, or a
foreign court's agent. Section 7 holds the answers.

The author, after the second playtest (2026-11-29): "Use a council of advisors to do
actions and ad bonuses."

**Built (2026-11-29)**, `src/engine/council.js` and the Court screen. As built: four seats
with culture's titles; candidates (kin, a vassal's son, a foreign adventurer, a churchman)
come one or two a winter to a pool of four; loyalty drifts toward what the realm gives; a
seated grown heir learns a quarter-point a winter in the seat's skill, carried into the
reign; under loyalty 30 a rumour comes as a matter (dismiss, bribe, trust), and after it the
councillor may embezzle, sell the war plans (the enemy fights with the plan that beats yours)
or side with a vassal or a foreign court, then flee. Preaching moves zeal only from a prince
able to call a holy war, and a little (with every chaplain preaching, crusades came 8 to 12 a
century in test batches). Measured: `sim/council.js` and KILLGATE round 7.

Before it was built: every task is measured
like a policy part (each best on some seeds, none best on most).

## 1. What it is

Four seats around the ruler. Each holds a person with one skill (1 to 8) who does
one task for the realm every winter and gives a standing bonus while seated.

| Seat | Latin | Greek | Muslim | Skill | Standing bonus |
|---|---|---|---|---|---|
| Chancellor | Chancellor | Logothete | Vizier | diplomacy | marriages accepted more often; one more trading post at 6+ |
| Marshal | Constable | Domestic | Amir of the armies | martial | adds to the general's strength in battle (the better of ruler and marshal) |
| Steward | Chamberlain | Sakellarios | Treasurer | stewardship | income, a little per point above 4 |
| Chaplain | Chaplain | Synkellos | Qadi | piety | authority each winter, a little per point above 4 |

## 2. Who sits

- Each winter brings one or two candidates: kin of the ruler (a grown child, a
  brother), a vassal's son, a foreign adventurer, a churchman. They are named and
  drawn like the family (portraits too).
- **An heir on the council learns.** A grown heir seated as marshal or steward gains
  a point in that skill every few years. Training the heir becomes a choice that
  costs a better councillor.
- A vassal's son on the council steadies that vassal's loyalty. A foreigner is often
  the most able and the least loyal.
- Dismissing a councillor offends their kin or patron (a little loyalty or authority).

## 3. What they do: one task a winter each

Tasks are chosen on the Council screen, or from the map: tap a province and send the
steward there. A task stays set until changed; changing it is the choice.

| Seat | Tasks |
|---|---|
| Chancellor | Court a house (the next marriage or offer of vassalage with it is likelier); calm a vassal (its loyalty rises); press a claim on a neighbour (war on it costs no authority for 5 years) |
| Marshal | Drill the levy (the army refills faster); scout a neighbour (its strength and plans shown, and battle orders are told); lead the army (the marshal's martial in battle, but a chance to be killed) |
| Steward | Collect (more gold this year); oversee building (cheaper building in one province); settle a province (its loyalty climbs) |
| Chaplain | Preach (zeal in your faith rises; the holy war matter comes more often); win the clergy (authority); ease a province of another faith (its faith cost to your grip falls over years) |

Every task's effect is a number from the engine, shown before it is chosen.

## 4. Rivals

Every realm has a council (rule 7: one rule for player and rivals). Rivals choose
tasks by temperament. Their councils are shown when the marshal scouts them.

## 5. What it must not do

- No task may be best on most seeds of a house. Each is measured against the others.
- No seat may make another system pointless: the steward's settling must not replace
  garrisons and grants in the matters; the chaplain's preaching must not replace the
  call matter.
- Four seats, four tasks a winter at most: with the matters, a winter stays two or
  three real choices, not a spreadsheet.

## 6. Order of building, if approved

1. Seats, people and standing bonuses (no tasks yet). Measured.
2. Tasks, one seat at a time. Measured.
3. Heirs on the council.

## 7. Questions for the author (the default if unanswered)

1. Four seats as above? *(Default: yes.)*
2. Should a councillor ever act against you (a plot, embezzlement) when disloyal?
   **Answered: yes**, "Whether for an internal or external faction". A disloyal
   councillor may embezzle, leak plans to a rival (the enemy reads your battle plan),
   or join a faction of vassals or a foreign court; the first sign comes as a matter.
