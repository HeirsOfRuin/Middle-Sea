# Frame: the Pestilence, the second era's major mechanic (approved 2026-12-09, at its defaults)

The author approved the second era as the Pestilence, 1347 to 1453, with the plague as its one
major mechanic (`docs/FRAME-era2.md`, 2026-12-09). This frame proposes what the plague does. It is
built after Phase 4 with the rest of the era; it is drafted now so the decisions are made early.
Approved 2026-12-09 (SPEC decisions): option B and the first wave from history, by default;
persecution out entirely, by the author's word. Every number is a starting value to be measured,
not tuned.

## The problem with what exists

The engine has no disease. A province loses men only to war, and a ruler dies only of age
(`D.death`: about 1.5% a year at 40, 5% at 60) or in battle. The history of 1347-53 says that is
not enough for this era:
- **It killed rulers and whole lines.** Alfonso XI of Castile in 1350 at the siege of Gibraltar;
  Simeon of Moscow with his sons in 1353; Edward III's daughter Joan in 1348 (`HISTORY.md` §9-11).
- **It travelled the trade routes.** From the Horde's siege of Caffa on Genoese ships to
  Constantinople by summer 1347 and Messina by autumn (§9).
- **It came back** in waves for the rest of the century.

## The design rule

**The plague tests authority; it does not roll dice on the score.** It strikes through the levers
the player governs (who rules, who obeys, what the land yields) and every answer to it is a choice
measured like a policy part. It never takes Legacy directly: a province's wealth level, which
Legacy counts, is not cut by the plague.

## Options

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| A. Plague as events | A card each wave: lose some gold and men, maybe a death | Small | No: nothing to play, and the gate would show it as noise (decoration) |
| **B. Waves on the map** | Each wave spreads province to province along sea lanes, trade routes and land links; a stricken province loses levy and tax for some years, its loyalty is tested, and the ruling family living there dies at raised odds; matters answer it | Medium: one engine subject (`plague.js`), its matters, a map mode | **Yes** |
| C. B plus population | Each province gets a people number; the plague kills people; wages and rents follow | Large: a new number in every rule | Not on the first pass (FRAME-era2 §4): only if B measures as decoration |

## Option B, in detail

**1. Waves.** The first wave is history: it starts at Caffa in summer 1347 and reaches
Constantinople the same summer. Where it goes from there is played: each half-year a stricken
province passes it to each neighbour by sea lane (most likely), by trade route, then by land
(least). Later waves come at random, about every ten to fifteen years, weaker and from a random
port, so no two centuries run alike.

**2. What a stricken province suffers** (starting values):
- its levy falls by 40% and refills at half speed for four years;
- its tax falls by 30% for four years;
- its loyalty falls by 10, more where its lord answers by squeezing (point 4);
- its wealth level is **not** cut (the design rule).

**3. Deaths.** Every member of the ruling family living in a stricken province faces 5% a
half-year on top of the age table while the wave lasts there (two half-years). For a ruler in a
stricken capital that is about one chance in ten a wave. The history: of the seven rulers of
1347, one died in the first wave. The target is about one ruler in seven in the first wave, across
all realms, and it is measured.

**4. The matters** (DESIGN §4: each answer best somewhere, measured like a policy part):

| Matter | Answers |
|---|---|
| The plague is in a neighbour's port | **Close the ports**: this province's trade income stops while the neighbour is stricken; the chance of catching it by sea falls by half. **Keep trading**: income kept, the risk kept |
| The court is in a stricken city | **The ruler leaves the capital**: the death risk is halved; authority falls (a ruler who runs is watched). **The ruler stays**: the full risk; authority rises if the ruler lives |
| The labourers ask for higher wages | **Hold wages by law** (the English Ordinance of Labourers, 1349, from memory): tax kept; loyalty falls, revolt risk for the next years. **Let wages rise**: tax falls further for the wave's term; loyalty rises. **Grant freedoms for service**: the levy refills at full speed; income lower for ten years |
| Penitents fill the roads | **Lead the processions**: piety and authority rise; the wave's chance to spread from this province rises. **Forbid them**: the spread risk is kept low; piety falls |

**Not in the game** (the author, 2026-12-09): the persecutions of the plague years. No choice,
no chronicle line, no note.

**5. One rule for the player and every rival.** Rivals are struck by the same waves and answer
the same matters through the same policy parts; `test/verbs.test.js` holds it as it does now.

## Worked example (starting values, not measured)

Castile, summer 1349. Alfonso XI (38) is besieging Gibraltar with his army; the court is at
Seville. The wave reaches Seville by sea from Granada's coast. Seville's levy of 24 falls to 14 and
refills at half speed; its tax of 9 gold a half-year falls to 6. Two matters come that winter: the
court is in a stricken city (the player keeps Alfonso with the army, so his risk is the camp's;
the camp is struck too: about one in ten that he dies), and Seville's labourers ask for higher
wages (the player holds them by law: tax back to 6, loyalty 62 to 50). Spring 1350: Alfonso dies.
Peter (15) inherits 40% of his authority (`D.inherit`) plus the heir's base, with Seville at 50 loyalty and Henry of Trastámara
(16) as a bastard brother with friends. That is the succession test the game is built on, brought
by the plague and made harder by the player's own answer.

## Questions for the author (the default if unanswered)

1. **The option:** B, waves on the map (default); A; or C.
2. **The first wave from history** (Caffa, summer 1347) and the later ones random (default), or
   every wave random.
3. **Starting values** as above, then tuned by the gate (default).

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| The plague is not decoration | `npm run gate:check`, plague off | Changes the end state on 10% of seeds or more |
| The first wave looks like 1347-53 | Each region's first stricken half-year, over the gate's seeds, against `HISTORY.md` §13 (checked 2026-12-10) | Ports first (Constantinople, Messina, Alexandria, Marseille inside two half-years of Caffa); the map crossed in 8 to 14 half-years (history: about 10, Caffa 1347 to Moscow 1353) |
| It tests succession | Successions a century, plague on and off | More with it; about one ruler in seven dies in the first wave |
| It does not decide the century alone | Strategic play's win rate on seeds where the player's ruler died of plague, against seeds where none did | A gap under 15 points (to be agreed) |
| Each answer is best somewhere | The matters' arms in the gate | Every answer best on some seeds |
| Trade still pays | Merchant play, plague on and off | Trade's carrying the plague costs it, but merchant play is not driven below careful play |
| The author's rule holds | The gate's AUTHOR'S RULE table, plague on | Strategic beats careful and blob on most houses |

## Status

Approved 2026-12-09. Nothing built; building waits for Phase 4 (FRAME-era2 §1).

**Built, 2026-12-16 (`7acc66f`)**, ahead of Phase 4 on the author's word (SPEC):
`src/engine/plague.js`, `D.plague` in `tuning.js`, the four matters in `matters.js`, the map's
Plague lens. Measured so far: the first wave over 200 seeds strikes 154 of 199 provinces, ports
inside two half-years of Caffa, Moscow at 13 (the frame's pass); one ruler in 11.9 died of it at
a death chance of 0.05, so it is 0.08 (one in 7.3, 30 runs). The rest of the table above waits
for the era's gate (KILLGATE R26 onward).
