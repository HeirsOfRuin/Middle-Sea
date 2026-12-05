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
- **The bot**: the strategic bot refuses an excused call unless the odds with it are clearly on
  the defender's side (D.pace.joinOdds). The passive bot refuses every excused call.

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
| Fewer wars land on the player | `tools/giants.mjs`: joined, attacked, turns at war, in 2+ wars | joined falls by a third; turns at war in strategic play under 40% |
| Weariness is felt and not crushing | the gate, a `noWeary` world switch | it changes the end state; strategic wins stay 25 to 35% |
| The excuse is used and not abused | the gate: strategic play forced to answer every call against judged | neither best on most seeds |
| One rule | `test/verbs.test.js`, `sim/check.js` | byte-identical; every part changes the end state |

## Status

Proposed 2026-12-05 from the author's choice ("Both"). To be built after the new map.
