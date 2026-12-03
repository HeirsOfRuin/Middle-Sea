# Frame: crusade and jihad

For the author's approval before anything is built. Nothing here is in the model
yet. History below is from memory and unchecked: it gets checked into
`docs/HISTORY.md` before it shapes a number.

The author, 2026-11-28: "crusades and jihadis need their own mechanic, because
they are the major mechanic for this eras campaign."

## The problem with what exists

The model has a placeholder: when Jerusalem is not latin, the Papacy calls a
crusade with a 10% chance each winter, and the four largest latin armies go. A
latin Jerusalem under attack may be helped by two latin realms. Measured in
round 2: a careful player joins 0.16 crusades a century, and a strategic one
0.40. The player never calls a holy war, never weighs answering one, and Islam
has no holy war at all. The century of the Crusades plays as if they were
weather.

## The design rule

**A holy war is a call that a whole faith hears. Answering it is a ruler's
choice that costs at home what it earns abroad.** Zeal builds when a faith loses
what it holds sacred. It is spent when a call goes out, and it sours when a
call fails.

## The proposal

1. **Zeal: one pool for each faith** (latin, Sunni; later Orthodox and Shia),
   from 0 to 100, and every realm sees it.
   - *It rises* when a holy place of the faith falls to another faith (Jerusalem
     +30, others +15), when a realm of the faith loses a province to another
     faith (+3), and when a holy war of the other faith succeeds (+10).
   - *It falls* in long peace on the frontier (-1 a winter), when a call is made
     (-25), and when a holy war fails (-15).
2. **The call.**
   - *Latin:* a latin ruler with authority 60 or more petitions Rome when latin
     zeal is 50 or more. Rome's holder (a realm, played by the same rules)
     grants or refuses, more readily to a house tied to it or that holds no
     land against it.
   - *Sunni:* a Sunni ruler with authority 60 or more, who borders land of
     another faith, proclaims jihad himself when Sunni zeal is 50 or more. No
     Rome is needed: the call rests on the man.
   - Either way, the caller names the target (a province of the other faith)
     and leads.
3. **The answer**, for every realm of the faith within reach, player and
   rivals alike:
   - *Send a contingent*: a tenth of the army or half of it. Authority +3 or
     +7. Men thinned by distance as now. Gold spent on the road.
   - *Refuse*: authority minus a tenth of the zeal when the call went out.
     Shame scales with how hot the call was.
   - *Fight at home under the cross* (latin realms with their own frontier
     against Islam: Iberia, the Baltic): your own war counts as answering, as
     the Pope granted Spain in the 1140s. Half the authority, none of the
     absence.
4. **The asymmetry that history had.**
   - *Crusade is the far expedition.* Armies come from across the sea for a few
     years, then go home. What they take becomes a new latin realm bound to the
     leader's house (Outremer), or the leader's own land if it borders his
     realm.
   - *Jihad is the near unification.* A jihad leader who wins may bind the
     neighbouring Sunni realms that answered least, as Zengi, Nur ad-Din and
     Saladin gathered Aleppo, Damascus and then Egypt. Holy war in Islam paints
     the map at home; holy war in Christendom paints it abroad.
5. **The military orders.** While latin zeal is above 40, a latin Jerusalem
   keeps a garrison of knights paid from Europe. This replaces the flat armed
   pilgrims. It grows with zeal and shrinks when zeal cools, so Outremer's
   strength rises and falls with Europe's mood, not with a fixed number.
6. **Legacy.** Holding your faith's holy places counts as an era goal. An
   Outremer founded by your crusade counts as bound to your house.

## Options

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| A. Keep the placeholder | A crusade as a random event when Jerusalem is not latin | None. It is weather, not a decision; 0.16 a century | No |
| B. Zeal, calls, answers, the asymmetry, the orders (above) | Holy war becomes the era's spine: a recurring choice for every house, with its own map-painting road on each side | About a round of model work; four decisions a century to write events for | **Yes** |
| C. B plus a full crusade army system (contingent commanders, warscore by contribution, titles shared out) | Closer to Crusader Kings | Heavy for a phone; the contingent choice in B carries the decision already | Later, if the playtest wants it |

## Worked example (illustrative numbers, B)

**1144.** Aleppo's emir has authority 66 and borders latin Edessa. Sunni zeal
stands at 58 after two lost border towns. He proclaims jihad on Edessa (zeal
-25). Mosul answers with half its army (+7 authority). Damascus refuses and
loses 6 authority. Edessa's 6,000 men face 14,000. Edessa falls in the second
summer. The emir binds Damascus, which answered least. Latin zeal rises 15 for
a crusader state lost, plus 3 for each province.

**1146.** Latin zeal stands at 61. France petitions Rome, and Rome grants the
call. The player, Castile, is called. Its choices:
- send half the army east (+7 authority), and leave Toledo to the Almoravids
  with half its defenders;
- send a tenth (+3);
- refuse (-6);
- fight Zaragoza under the cross at home (+3, no absence).

Each is best on some seed, depending on how strong the Almoravids are that
winter. That is the decision the placeholder never offered.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| Holy wars recur | gate: calls each century, by faith | 2 to 5 crusades and 2 to 5 jihads on most seeds |
| The player is asked | gate: calls reaching the player's house | At least two in most latin and Sunni runs |
| Answering is a real choice | gate: the player's answer as an arm (half, tenth, refuse, at home) on the same seeds | Each best on some seeds; none best on more than half of any house |
| Jerusalem is fought over | gate: changes of hand | At least once in 50-80% of runs |
| Jihad unifies | gate: Sunni Syria and Egypt under fewer houses by 1200 than in 1100 | On most seeds |
| Nothing breaks the core | THE CORE, THE AUTHOR'S RULE | Both still hold |
| No decoration | gate:check | Every new part changes the end state |

## A note on tone

These are real faiths and real wars. The game shows each side's holy war as its
own people saw it, gives both the same weight in the rules, and makes neither
the villain. The notes say plainly that the mechanics simplify.

## Status

**Approved** by the author, 2026-11-29: "I like it! Make sure military orders
are involved as well. Being a patron of one would be really handy to have a
small force of them stationed in your realm."

**Built in the kill-gate model, round 4** (`prototypes/killgate/model.js`,
"Holy war"). What differs from the frame above, each found by a run:
- *Zeal grows each winter while another faith holds Jerusalem* (latin 1.5,
  Sunni 0.7) and cools 1 otherwise. Without it, zeal rose only on fresh
  losses. After the first call it never climbed back, and Sunni zeal never
  reached a call at all, since Jerusalem fell in 1099.
- *A jihad strikes the nearest Christian land; Jerusalem only from next door.*
  With Jerusalem as every jihad's target, the kingdom fell between 1120 and
  1140 in most runs, two generations early.
- *Patrons fund the East as well as their chapters.* Each patron adds 1,300
  men to its order and keeps a chapter of up to 1,000 at home. When chapters
  were paid out of the order's strength, a dozen European patrons left the Holy
  Land almost empty.
- *Armed pilgrims stay* (1,000 a summer to a latin Jerusalem, up to 5,000 above
  its levy), beside the orders, from 1100. Without them the kingdom fell before
  the orders were strong.
- *The orders count in a realm's strength as rivals weigh it,* so they deter
  attacks as well as fight them.
- *An army sent away is away.* While a realm has a contingent in a holy war, it
  fights its other wars with what is left.
- *A won crusade shares its spoils* with those who marched, by the share they
  sent.

Measured: `docs/KILLGATE.md`, round 4.

## The election and the host (2026-12-02, built)

The author, on the answer to a call barely mattering (round 12: every answer within the noise on
four houses): "I think the top 4 influential houses of the religion should be offered a vote
between them and 2 other leaders to be the war leader. Then if the player is voted in, based on
relations, influence, and martial, they lead the combined army. Otherwise their forces actually
leave for it."

As built (`src/engine/holywar.js`, `src/engine/armies.js`; numbers `D.elect`, tuned):

- **The call.** As before, a holy war is preached when the faith's zeal reaches `D.zealCall`, by
  the house of the faith with the most authority (at least `D.callAuth`); a crusade needs Rome's
  grant. Byzantium may still be the one who asks.
- **The vote.** The faith's four greatest houses by influence (what they hold, bind and sway,
  weighed as Legacy weighs it) vote among themselves and the two best soldiers of the faith
  beyond them (by the ruler's martial). Only houses of the faith vote or stand: the latin houses
  choose who leads a crusade. A house that already leads a war of its own, or has nothing to
  strike, does not stand.
- **How a house votes.** For itself, or for another by what it thinks of it (`pacts.js
  attitude`), that house's influence and its ruler's skill at war. Votes are weighed by the
  voter's influence. A rival votes at once; the player, if one of the four, on a card that shows
  each candidate's influence, martial, what it thinks of the player, what it would strike, and the
  votes cast so far. The bot votes by the rivals' rule.
- **The count** comes as the next half-year begins. The house chosen declares the war on its own
  target and leads it; the faith is called to it as before (half, a tenth, the frontier, refusal).
- **The host.** The leader's first army is the host. When the player leads, it is the player's
  to command, and every contingent marches to it and goes where it goes.
- **Forces that leave.** A contingent's men are taken from its realm's levy and march as an army
  of their own, from the capital to the host. They are not at home to defend it or to deter, and
  the levy does not refill in their place. They take no orders from home. When the war ends, or
  the realm leaves it, the survivors come home.

What is measured: the gate's answer arms (half, a tenth, the frontier, refusal), now that sending
men costs the realm them at home; how often the player is elected; whether contingents reach the
host.

## How often (2026-12-03, built)

The frame's first claim is 2 to 5 crusades and 2 to 5 jihads a century on most seeds. Round 13
(1,200 strategic centuries) had crusades at 5.07 a century but in the range on only 42% of
runs, in two lumps: 19% of runs saw one crusade, and 38% saw six or more (up to 19). Jihads were
at 3.59, in the range on 60%.

Two traces showed why. Where Jerusalem stayed latin all century, latin zeal spent the opening
call of 1100 and then only cooled: one crusade. Where Jerusalem fell, its loss (+30) and the
grievance of every winter after (+1.5) brought a new call on Jerusalem every 3 to 15 years, most
of them failures. The history has both shapes, with longer gaps: Edessa's fall in 1144 called
the second crusade, Jerusalem's in 1187 the third, and no great crusade followed another within
eleven years.

Built (the author, 2026-12-03: "Work on the fixes to phase 1 exits"):
- **The land of Outremer burns as a holy place.** Latin land within three marches of Jerusalem
  lost to another faith raises latin zeal by 15 (`D.zealOutremer`), not 3.
- **A faith rests twenty years between its holy wars** (`D.holyRest` 40 turns, from the call).
  The menu and the 'call' matter say when the faith may call again.

Measured on 120 strategic centuries (20 seeds × 6 houses) before the gate:

| | Round 13 rules | Edessa rule only | Both | Failure sours more (zealFail 35) |
|---|---|---|---|---|
| Crusades a century | 5.82 | 5.86 (with zealFail 25) | **3.92** | 3.45 |
| In 2 to 5 | 32% | 41% | **93%** | 53% |
| One crusade or none | 18% | 6% | 7% | 28% |
| Jihads a century, in 2 to 5 | 3.63, 66% | 2.89, 73% | **2.92, 78%** | 2.35, 71% |

A failure souring zeal harder (`D.zealFail` 15 → 35) cut the high runs but doubled the runs with
one crusade, and is not taken. With the rest, a century holds at most five calls of a faith;
55% of runs reach five crusades.

Two more of Phase 1's claims, measured on these rules, paired by seed (30 seeds a house):
- **Patronage pays on the latin frontier with no change.** Strategic play with patronage
  against without, on Castile, Sicily, Jerusalem and Hungary (120 pairs): Legacy +0.21 ±0.08,
  wins +7.5 ±4.1 points (Jerusalem +20 ±7, the others inside the noise). Round 13 had it inside
  the noise on all four. Making a chapter fight as knights (three levymen a man) added nothing
  on top (wins −0.8 ±4.7) and is not taken.
- **The bot's own answer stays.** An answer that fights the frontier only where the foe there is
  weak, and otherwise sends half, did worse than the answer as built on the five houses that are
  called (150 pairs: Legacy −0.10 ±0.12, wins −4.7 ±4.6; Sicily −17 ±10, Jerusalem −20 ±7). It is
  not taken. Each forced answer is still best on a fair share of seeds (round 13: 21 to 31%).

The full gate after round 14 measures all of it at 200 seeds an arm.
