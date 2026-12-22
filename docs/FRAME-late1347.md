# Frame: the late century of 1347 (the free companies and the Western Schism)

The author, 2026-12-22: "Go ahead, build up the other systems needed for the be era". The era's
frame (`FRAME-era2.md` §4) named the late century's three rules: free companies, the Schism, and
bombards. The bombards are an advance of 1347's tree now (from 1420, sieges much faster). This
frame is the other two. **Approved 2026-12-22 and built.**

## The problem with what exists

1347 plays the plague and nothing else that belongs to it. From 1360 to 1453 its rules are
1100's: a war ends and its soldiers vanish; the Latin church is one realm in Rome that never acts.
The two things that shaped the century's middle, the companies that lived off France and Italy
between wars and the forty years with two popes, are missing, so the late game plays like 1100
with different names.

## The design rule

Each rule is a choice the player makes and the rivals make by the same rule, at a moment the
history put there. Neither runs as a script: no realm is forced into an obedience or made to suffer
a company because the history says so.

## Options

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| **Companies A: cards only** | After a peace, a realm that hired mercenaries gets a card: pay them off, or they loot a province. | Small: one matter. | No: nothing on the map, and it ends in one turn. |
| **Companies B: a company on the map** | After a peace (from 1360, the Treaty of Brétigny), a realm that hired 2,000 or more mercenaries in the war leaves a free company where its army stood: an army that answers to no one. Each half-year it loots the province it stands in (no dues or levy from it, loyalty −5) and moves to the richest neighbour. Any realm can fight it (a battle, the usual rules), buy it off to march into a neighbour's land (gold equal to its men), or hire it for a war (it becomes mercenaries at half price). It dies out after 10 years or when beaten. | Medium: an army with no owner; three answers; the bots weigh them as matters. | **Yes.** It is what the companies were: a cost of war that lands on whoever is nearest. |
| **Schism A: one card** | In 1378, each Latin realm chooses Rome or Avignon; nothing follows. | Small. | No: a choice with no consequence is the kind the author rejected (SPEC, matters). |
| **Schism B: two obediences** | In 1378 (or when the pope dies after 1375), the church splits: a pope at Avignon (Provence) as well as Rome. Each Latin realm chooses an obedience on a card: Rome, Avignon, or wait (choose at the next winter; refusal is not on offer past three). Same obedience: relations +10. Other obedience: relations −10, and its holy wars do not call you. A realm that holds or binds the other pope's seat can depose him (a matter, authority +3, the other side −5 with it). From 1409 a council is called: each realm may send envoys (gold), and the realm that sends the most when it ends (1417, or when one obedience holds all but two Latin realms) gains authority 5 and Legacy 0.1; the church is one again. | Medium: a realm flag, two matters, a council tally. | **Yes.** It turns a date into forty years of alliances. |
| Schism C: B plus a third pope (Pisa, 1409) | As B, with Pisa's line. | More words for the same choice. | No. |

## Worked example (B and B, invented numbers)

France, 1361. Peace with England after Poitiers; France hired 3,000 mercenaries in the war. A free
company of 3,000 stands in Champagne. That winter it loots Champagne (France loses its dues there)
and moves to Burgundy, the richer neighbour, held by France's vassal. The card offers three:
fight it (France has 6,000 at hand, odds 74%, losses on both sides); send it on (20 gold a
thousand, 60 gold, and it marches into a neighbour's land that France chooses); or hire it (for
France's next war, at half the mercenary price). France pays 60 and sends it into Savoy. Savoy's
ruler, at war with Milan, hires it.

1378. Gregory XI dies in Rome; the cardinals elect two popes. France's card: Avignon (relations
+10 with Naples and Castile, who choose it too; −10 with England and Hungary). England chooses
Rome. Their next war: neither can call the other's holy war. 1409: the council. France sends 40
gold of envoys, Hungary 60; Hungary's king gets the credit in 1417.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| A company costs a realm something and its three answers each pay sometimes | matters' paired arms (gate:check) | every answer live; no answer best on 80% of seeds |
| Companies do not end games | gate:best survival, 1347, paired | survival does not fall past two SE on any house |
| Obedience changes a war: realms of one obedience ally more | count alliances by obedience, 200 seeds | same obedience allies more often, past noise |
| The council is worth sending envoys to, not always | gate:check arm | live; strategic bot sends on some seeds, not all |
| 1347's win rates stay in band | gate:best, 1,600 runs | every house 10 to 35; pooled near 15 |

## Questions for the author (the default if unanswered)

1. Companies from 1360 only, or from the first peace after 1347? (Default: from 1360.)
2. Can the player hire a company that is looting their own land? (Default: yes, at half price.)
3. Should the Schism happen on its date every game, or only if the pope dies after 1375 with the
   cardinals split (a roll)? (Default: on its date, 1378.)

## Status

Approved and built 2026-12-22 (the author: "Go ahead with the free companies and Schism frame"),
the three defaults standing. `src/engine/late.js` holds both rules; the matters are `company`,
`obey`, `council` and `depose` (`matters.js`), answered by the bots in `policy.js`; their tuning is
`D.late` (`tuning.js`); the era's dates are `ERA.late` (`era1347.js`).

Changed from the frame, measured on one century (France, seed 7): a company is half the men still
above the levy at the peace, at most 6,000, not a share of every mercenary hired. Counting every
hire since the last peace made 753 companies in the century, the largest 143,000 men; the surplus
rule makes about 200 (two a year across the map), 2,100 men at the median, 1 to 5 loose at once.
Companies in one province join. The table under "What will be measured" is run with the 1347
refit (KILLGATE R37).
