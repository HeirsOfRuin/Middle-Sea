# Frame: the pace of war

The author, 2026-12-05, after his first century: "I don't think we need to make wars larger, the
breather was nice. Too many wars quickly are my problems." Offered two remedies, he chose
"Both": an ally's call that can be refused at no cost when the realm is already at war or newly
crowned, with the card showing what the realm carries; and war-weariness, the realm worn by
long war and rested by peace. One rule for every realm (rule 7).

## Where his wars came from

`tools/_giants.mjs`, 60 centuries an arm on the new map, six houses:

| | Wars declared a century | Attacked | Joined (ally calls answered) | Turns at war | In 2+ wars |
|---|---|---|---|---|---|
| Strategic play | 7.1 ±0.7 | 4.9 ±0.5 | 5.2 ±0.5 | 47.7% | 6.2% |
| Passive play | 0.1 | 5.9 ±0.6 | 5.4 ±0.6 | 29.2% | 4.5% |

About five of a good player's seventeen wars a century are calls he answered. Today a call costs
something to refuse: 3 authority and the marriage tie (a tied house), or 6 authority and the
alliance (an ally), or 15 loyalty of the vassal (a lord's own vassal). The strategic bot
answers every call. A player who refuses to be dragged in pays for it each time; a player who
answers is at war a third of the century before his own wars begin.

## 1. A call that can be refused

- **Excused**: a realm already at war, or crowned within the last two years (four turns), may
  refuse an ally's call at no cost: the tie, the alliance and the vassal's loyalty stay. The
  card says why ("you are at war with the Seljuks" or "your reign is a year old").
- **Not excused**: as now. Refusing costs what it costs.
- **The card shows what you carry**: your wars and against whom, your grip (authority over its
  load), and the odds of the two sides (strength of the attacker's side against the defender's
  with you in it). Numbers from the engine; the screen computes nothing.
- **Rivals alike**: a rival excused refuses its call with chance D.pace.excused (it may still
  come), and pays nothing. A rival not excused answers as now (D.pact.join).
- **The bot**: every bot refuses an excused call unless the side it would join is at least
  D.pace.joinOdds times the other with it in it. The answer reads no temperament, because the
  player's cards are answered by the standing orders (`test/verbs.test.js`).

## 2. War-weariness

- Every realm carries **weariness**, 0 to 1. Each half-year at war adds D.pace.wear (a second
  war at once adds it again); each half-year at peace takes away D.pace.restore.
- **Levies refill slower**: by (1 − weariness), on top of the half rate at war.
- **Loyalty falls**: every province loses D.pace.loy × weariness a half-year, so a long war
  wears the land until something rises.
- **It shows**: the realm sheet and the war page say "the realm is weary" with the number
  behind a tap; the war card's odds count the levy as it is.
- **Rivals alike**: their judgement of a war (policy.js) reads their own weariness, so a worn
  rival is slower to start a new one.

Weariness replaces nothing: the rest after a peace (D.rest, a year) stays.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| Fewer wars land on the player | `tools/_giants.mjs`: joined, attacked, turns at war, in 2+ wars | joined falls by a third; turns at war in strategic play under 40% (not met: below) |
| Weariness is felt and not crushing | the gate, a `noWeary` world switch | it changes the end state; strategic wins stay 25 to 35% |
| The excuse is used and not abused | the gate: strategic play forced to answer every call against judged | neither best on most seeds |
| One rule | `test/verbs.test.js`, `sim/check.js` | byte-identical; every part changes the end state |

## As built, and the first measurement (2026-12-05)

Built as above, with tuning `pace` (`src/data/tuning.js`): excused for four turns after a
crowning; a rival excused comes with chance 0.3; weariness +0.06 a war a half-year, −0.12 at
peace; loyalty aims up to 12 lower; good play starts no war above 50% weary. World switches
`noPace` and `noWeary`. Two things changed in the building:

- **The excuse is the realm's as the cards came up.** Cards are answered one after another, so
  joining the first call made the realm "at war" and excused the second. The screen, and the bot
  deciding from it, see both as they stood. `test/verbs.test.js` caught it on three temperaments.
- **The answer reads no temperament.** The player's cards are answered by the standing orders,
  which carry none, so "passive play refuses every excused call" could not be the same on both
  paths. Every bot joins an excused call, and a small realm's plea, only when the side it would
  join is at least 1.2 times the other with it in it.

Measured on the new map with small realms holding harder (`tools/_giants.mjs` and
`tools/_calls.mjs`, scratch; 60 centuries an arm, 18 for the calls; ±1 SE):

| Strategic play, a century | Before war pace | With it |
|---|---|---|
| Turns at war | 56.2% | **52.0%** |
| Wars declared | 8.7 ±0.8 | 7.7 ±0.6 |
| Attacked | 5.3 ±0.6 | 4.2 ±0.3 |
| Calls answered | 9.3 ±0.9 | 9.0 ±0.9 |
| Calls that cost something to refuse | about 5.2 | **3.4** |
| Calls free to refuse: excused, or a plea | 3.2 (pleas) | **6.3** (2.8 excused, 3.6 pleas) |

**It fails the frame's own pass line for the bot** (calls answered down a third; turns at war
under 40%). The bot still answers most calls because by the odds they are good wars to join.
What changed is the player's load: of about 9.7 calls a century, two thirds can now be refused for
nothing, and the wars a player cannot stay out of without paying (attacked, plus calls that
cost) fall from about 10.1 to 7.6 a century. Whether that is enough is the author's to say after
playing; the gate (with `noPace` and `noWeary`) says what each part is worth to good play.

## Status

Approved 2026-12-05 ("Both"). Built 2026-12-05; the gate is to run.
