# Frame: troops, recruited as in Crusader Kings III (approved 2026-11-30)

The author (2026-11-30): "I also want to add recruitment of troops, like CK3. It was a good
management system for it". Taken as approval of the CK3 shape: levies from the land, and
regiments of men-at-arms bought, paid and chosen by type. The numbers are measured before they
are believed.

## 1. Two kinds of soldier

- **The levy.** What the land raises: the men every realm already has (wealth of each
  province × its people's horse tradition). It refills by itself, costs only its upkeep, and
  is the bulk of every army. Unchanged.
- **Men-at-arms.** Regiments of professionals, bought with gold (a recruiting price) and kept
  with gold (upkeep each half-year, double while at war). A regiment is 500 men. It fights far
  above its numbers in the battles it is made for, and below them in the ones it is not. A
  regiment that loses men in battle is brought back to strength at court, for gold.

## 2. Five types, named for the culture that raises them

| Type | Good in | Beaten by | Named, for example |
|---|---|---|---|
| **Heavy horse** | a pitched battle (the charge) | spearmen | knights (Franks), cataphracts (Greeks), mamluks (Turks, Arabs), druzhina (Rus) |
| **Spearmen** | holding strong ground; against horse | archers | serjeants, skoutatoi, ahdath (town militia), Norse huscarls |
| **Archers** | holding walls and ground; against spearmen | light horse | crossbowmen (Italians, Franks), toxotai (Greeks), Turkish foot archers |
| **Light horse** | raiding; against archers | heavy horse | turcopoles, horse archers (Turks, Cumans, Magyars), jinetes (Andalusis) |
| **Siege engineers** | a siege (each regiment speeds it) | (not a battle troop) | engineers, mangonel crews |

Each culture raises all five; one type is its own and costs less and fights a little better (the
Franks' knights, the Turks' horse archers, the Greeks' cataphracts, the Andalusis' jinetes, the
Norse spearmen, the Italians' crossbowmen).

## 3. How a battle reads them

A side's strength in a battle is its levy (as now) plus each regiment's men × its type's worth in
that plan, cut where the enemy brings what beats it (a regiment facing a counter fights at half
its edge, in proportion to how much of the enemy is that counter). A scouted enemy's regiments
are shown (the marshal's task), so choosing what to recruit is choosing what to beat.

## 4. How many

At most **2 regiments, plus one for every two provinces held, plus one if the marshal's skill is
6 or more**. Gold and upkeep are the real limit: a regiment's upkeep is a few gold a half-year, a
war doubles it, and a treasury that runs dry disbands the newest regiment first.

## 5. Rivals

Every realm recruits by temperament and culture (rule 7): an aggressive realm keeps heavy horse,
a careful one spearmen and archers, a steppe realm light horse.

## 6. What it must not do

- No type best on most seeds; none useless. Measured by forcing each type in turn.
- Men-at-arms must not make the levy pointless, nor gold a straight line to winning: their
  upkeep must bite.
- Authority stays the core: a large standing army costs gold, not authority, and does not hold
  land by itself.

## 7. On the screen

The War tab gains **Your army**: the levy (raised, its full size, how fast it refills), each
regiment (type, men of 500, what it is good in and beaten by, upkeep), recruiting (each type's
price and what it does, the slots left), bringing a regiment back to strength, and disbanding.
A battle line names the regiments that decided it.

## 8. As built (2026-11-30)

Where the build differs from the frame above, and why:

- **A regiment is 1,000 men, not 500, and war raises upkeep by half, not double.** As first
  built (500 men, double upkeep, the worths of §3 lower), strategic play with men-at-arms won
  17% of 24 paired centuries against 38% without them: the regiments cost more than they
  won. At 1,000 men, stronger worths and ×1.5 upkeep at war, 33% against 29% (24 centuries,
  inside the noise; the 600 below overturned it).
- **Worth in each plan** (how many levymen a man is worth; `src/data/army.js`): heavy horse
  3.0 in a pitched battle, 1.5 or less otherwise; spearmen and archers 2.4 holding ground
  (archers 1.9 in a siege); light horse 2.8 raiding; engineers below a levyman in a fight,
  each regiment adding 35% to a siege's progress. A culture's own type costs 80% and is
  worth 15% more. Where the enemy brings the type that beats a regiment, its edge is cut by
  up to half, in proportion to how much of the enemy is that type (three times its share,
  capped).
- **Light horse raise a raid's plunder** by 25% a regiment.
- **Slots**: 2, plus one for every two provinces, plus one for a marshal of skill 6.
- **Losses** fall on regiments as on the levy; refilling costs half the price for the men
  missing. A treasury that cannot pay disbands the newest regiment.
- **Each type's edge is doubled** (`D.army.edge` 2: a type's worth above a levyman's, in the
  battles it is made for, times two; heavy horse in a pitched battle is worth 5 levymen). At
  the worths above alone, 600 paired centuries of strategic play won 35.8% recruiting nothing
  and 32.0% recruiting as it judged: regiments cost good play 3.8 ±1.8 points. Raised only for
  a war and paid off at peace, they did no better than none (35.8% both): at that edge a
  regiment earned no more in war than it cost. At edge 2: judged 32.0%, none 31.7%, raised
  for war only 34.0%.
- **Good play raises regiments for a war and pays them off at peace** when no neighbour
  threatens, as paid soldiers were in the age. Rivals recruit by temperament (aggressive:
  heavy horse, kept; careful: spearmen and archers, kept; merchant: archers; strategic: its
  own culture's type, engineers at war, paid off at peace).
- **The screen**: the War tab's Your army; each type shows its price, the battles it is made
  for, what beats it and its upkeep; a type the winter's other plans leave no gold for cannot
  be ticked, and the gold to spare is shown. A battle's report names the regiments that told,
  and what blunted them.
