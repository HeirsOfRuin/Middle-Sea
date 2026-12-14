# Frame: gold that matters late in a century (draft, 2026-12-12, not approved)

The author, after his Fatimid century (2026-12-12): "We need to make money matter for more in
late century. Purchasing new inventions perhaps, like different weapon/armor designs for your
state armorers, building a palace or grand buildings (like a wonder) that takes 10-30 years."

## 1. The fault

Each of the author's three measured centuries ended on a hoard: 2,104 gold as Rum, 1,262 as
Jerusalem, 3,033 as the Fatimids (`FRAME-phase3.md` §9). The things gold buys are small and run
out: a building costs 20 to 50 and takes one to three half-years, a province has at most five
slots, walls and wealth have ceilings, and research is paid in scholars, not gold. By mid-century
a well-run realm has bought everything worth buying.

What is added must be **large** (hundreds of gold to thousands), **slow** (years to decades, so a
reign plans for it) and **worth it** (it changes a number that matters, or nobody pays).

## 2. The state armourers: designs bought with gold

Each kind of troops (heavy horse, spearmen, archers, light horse, engineers) has a **quality**
from 0 to 3. The court commissions the next quality from its armourers: it pays the price, and
after the years given every regiment of that kind in the realm fights at the new quality. One
commission at a time.

| Quality | Price | Years | In battle | Upkeep |
|---|---|---|---|---|
| 1 | 150 | 4 | +8% | +5% |
| 2 | 300 | 6 | +16% | +10% |
| 3 | 600 | 8 | +24% | +15% |

Each quality has a name by culture and kind, drawn from what was made in the century (mail
hauberks and the great helm for Latin heavy horse; lamellar for Greek and Turkic; the composite
bow's workshops; counterweight engines for engineers). **Every name is from memory until checked**
and goes in `docs/HISTORY.md` before it is shown. The advances of war (lance, crossbow, keeps,
trebuchet, Greek fire) stay as they are, paid in scholars: the armourers are paid in gold.

## 3. Great works: ten to thirty years

A great work is begun in a province and paid **by the half-year** while it rises, so it draws on
the treasury for a reign or more. Short of gold, it waits; it is never lost: gold paid for a
work that never stands is the fault the author found in the slots, not to be built again. One at
a time per realm.

| Work | Where | Price a half-year | Years | When it stands |
|---|---|---|---|---|
| A palace | the capital | 12 | 10 | authority's cap +10; the court's seats draw better candidates |
| A great church or great mosque | any province of the realm's faith | 15 | 20 | loyalty of that faith +12 in the realm; renown |
| A citadel | any province | 10 | 12 | walls +3 there and never taken by a single siege's first winter |
| A wonder | named places only | 25 | 25 to 30 | renown, twice a great church's; one in the world |

**Wonders** are few and named, each once in the world: the first realm to finish one has it, and
another realm building the same one stops when it is taken (and keeps what it paid as a lesser
work there). Candidates from what was built in the century, to be checked first: the
Pantokrator monastery (Constantinople), the cathedral of Monreale (Sicily), Notre-Dame (Paris),
the Kutubiyya (Marrakesh), the Citadel of Cairo. A work's card says "In history: ..." as the
aims do.

**Renown counts in Legacy.** Without it, a work is gold spent on a number nobody is judged by,
and a rational player would not pay. Renown is added to a house's weighted holdings as if it held
land of that worth: a great church as one province of wealth 3, a wonder as two. The weight is
sized so that works pay inside good play and never win alone (the author's rule of 2026-11-28),
and the gate measures it as a part of good play.

## 4. Rivals build them too

One rule: the bots commission armourers and begin works by their temperament (a merchant builds a
great church, a strategic court a palace, a warlike one its armourers), and a part of good play
(`works: judge | none`) is measured by gate:check and the gate.

## 5. Questions, with the defaults taken if he says "go with your recommendations"

1. **Armourers by kind of troops with qualities 0 to 3** (default), or named designs per culture
   bought one by one.
2. **Great works paid by the half-year, waiting when gold is short** (default), or paid whole at
   the start.
3. **Renown counts in Legacy**, sized so works never win alone (default), or works give only
   their effects.
4. **Named wonders, once in the world** (default), or no wonders.

## 6. Build and measure

1. History first: the names of designs and works, and their dates, into `docs/HISTORY.md`.
2. Engine: `src/engine/works.js` (armourers, works, renown) and the data in `src/data/works.js`;
   the save goes to version 10 with a migration and a fixture.
3. Policy, gate:check, the gate (gold left at the end of a century is reported by house).
4. Screens: a works page under the court, the armourers on the army page.

After the slot fix's gate and with the levels, since both change what a century is worth.
