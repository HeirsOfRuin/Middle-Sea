# Middle Sea (working title): one-page spec

A grand strategy game on a real map of Europe and the Middle East. You are a
dynasty ruling a state. Each generation you build the ruler's authority, spend
it on the map, and find out whether the heir can hold what you painted.

Status: **Stage 2 kill gate run, 2026-11-28** (`prototypes/killgate/`, results
in `docs/KILLGATE.md`). The author approved this spec by starting the build
(decisions table). Rules marked *(kill gate)* were added or changed by what the
model found. All history below is from memory and unchecked. Every number is
tuned, not sourced. Next gate: the author reads `docs/KILLGATE.md`; then the
Stage 3 design proposal.

---

## Setting

**The game:** Europe and the Middle East, from Iberia to Persia and from
Scandinavia to Egypt. It is played as a set of separate eras between 1000 BCE
and 1600 CE. All eras share one engine and one map. An era is data: who starts
where, their rulers, the unit roster, the innovations available, the event deck
and the era's goals.

**Why separate eras and not one run from 1000 BCE to 1600 CE.** A single
2,600-year run breaks three things:
- the history, because one technology tree across that span turns into fantasy;
- the balance, because no one can measure a run that long;
- the writing budget, because every period needs its own events.

**First era: the Crusades, starting in 1100 and ending in 1200.** No other
period on this map has more states of comparable weight pulling on each other
across the Mediterranean. Candidate starting powers (unchecked):
- the Byzantine Empire under Alexios I Komnenos;
- the Seljuk Sultanate of Rum, the Great Seljuks, the Danishmendids, and the
  Syrian emirates of Aleppo and Damascus;
- the Fatimid Caliphate, with its vizier al-Afdal;
- the crusader states: Jerusalem, Antioch, Edessa, and later Tripoli;
- Norman Sicily and Apulia;
- Venice, Genoa and Pisa;
- in Iberia, León-Castile, Aragon and the Almoravids;
- the Holy Roman Empire, France, England, Hungary, Poland, Kievan Rus, Georgia
  and the Papacy.

Later eras, in rough order of fit: the Successors of Alexander (323 BCE), the
Black Death (1340s), the Ottoman rise (1453 to 1600), Justinian and the
Sasanians (527 CE), Rome and Carthage (264 BCE), and the Iron Age kingdoms
(c. 900 BCE). Each new era is a scope widening (F10): every gate is measured
again when it goes in.

**Why it is a game.** In these periods a realm was held together by the person
at its head. Conquest, taxes and levies all spent the ruler's standing. A
strong king's death could undo a generation of gains in one season. That
tension between spending standing to grow and keeping enough of it to hold on
is a strategy game, and it is where the drama comes from.

## Core loop

One turn is half a year. A run of the first era is about 200 turns: a hundred
years, three to five rulers.

1. **Winter: the court.** Council business, buildings, innovations, marriages,
   diplomacy, plots and events. This is where authority is earned or spent on
   decisions.
2. **Summer: the campaign.** Moving armies, sieges, battles, raids and
   crusades. This is where authority is spent on the map.
3. **Resolve.** Income, upkeep, provinces' loyalty, the spread of innovations,
   and births, deaths and illness among the ruling family. The rival states run
   the same functions as the player.
4. **Succession, when the ruler dies.** The heir takes the throne with low
   authority. Every vassal, governor and recently taken province tests its
   loyalty against it. A realm held on borrowed authority cracks; a well-held
   realm passes on whole.
5. **The Legacy ledger.** Each province-year under your colour is counted, and
   the map is snapshotted at each ruler's death.

## The scarce resource

**Authority: the ruler's personal standing, not the state's money or men.**

- **It is spent on:** conquest, levies, new taxes, overruling the council,
  land held far from the capital, and land of another faith or culture.
- **It is earned by:** victories, justice, good marriages, piety, time on the
  throne and a loyal council.
- **Every held province has a holding cost.** The cost rises with distance from
  the capital, difference in faith and culture, and how the province was taken
  (inheritance costs least, conquest most). If the total cost exceeds the
  ruler's authority, the realm is over-reaching: loyalty falls and revolts
  become likely.
- **Authority does not pass on whole.** The heir inherits a share of it, and the
  rest has to be earned again.
- *(kill gate)* **Every province makes every other one dearer.** The total
  holding cost is multiplied by 1 + (provinces held) / 20. Without it, a large
  start could carry three times its land and won every run; a flat cost per
  province was no brake on a realm that starts big.

**How it differs from the last games' resources:**
- Silk Road's resource is money.
- Touchline's is morale.
- The Company's is the gap between being feared and being trusted.
- Imperator's is legions' loyalty within one civil war.
- Here it is one person's standing, and it is tested again with every
  generation.

It is also the brake on the snowball. Map painting stays satisfying because
every province you paint has to be held, and the test of holding it comes when
you can least control it.

Money, men and supplies are real but secondary. The question each generation
asks is whether the ruler can hold what they have.

## Per-turn decision

**In winter:** given the ruler's authority, the realm's holding cost, the
council's loyalty, the treasury and the heir's age and prospects, decide where
the authority goes:
- into growth: a war, a claim, a new tax;
- into holding on: justice, gifts, concessions to vassals;
- into the next generation: the heir's marriage and education, and the
  succession law.

**In summer:** decide which war is worth the authority it will cost, and
whether to press a won battle or stop before the realm overreaches.

## The ways to lose

- **The dynasty dies out.** No eligible heir is left.
- **The capital falls.** Another power holds it for 4 consecutive turns.
- **The ruler is deposed.** Authority stays at zero for 4 consecutive turns.

## The one way to win

**Legacy at the era's end.** Legacy is the sum of every province-year held
(full weight), bound as a vassal or tributary (half weight) or under your sway
through trade, faith, marriage or culture (quarter weight). Each fulfilled era
goal adds to it, and so does the dynasty's survival to the end. Era goals in
the first era might be to take or hold Jerusalem, restore the Byzantine borders
of 1025, or hold the western end of the eastern trade.

The score is placed on a ladder of the era's historical houses, which are
scored by the same function. A score is never typed in.

The win generalises across starts and eras because every house and every era
is scored by the same function. A small house that survives and grows can
outrank a great empire that broke apart.

*(kill gate, round 2)* **Legacy paints the map; it does not count what you
build at home.** Each province weighs its wealth in 1100, whatever it is worth
now. *(Revised 2026-12-01, round 11: a province now weighs its 1100 wealth plus half of
every level gained or lost since, at the author's word; see the decisions table.)* A bound realm counts a third, not a half. **A win needs growth:** Legacy of
1.1 or more (the house held, bound or swayed a tenth more than it began with,
across the century), as well as a place in the top half of the ladder. Without
both, a large house that sat still won by outliving rivals that shrank.

*(kill gate, round 3)* **The bar is raised for strategic play.** A win needs
Legacy of 1.1 or more and a place in the **top third** of the ladder. Legacy is
measured against the house's 1100 holdings **or 6, whichever is larger**: a
house of one town does not double its Legacy by taking a second.

*(kill gate, round 4)* **Influence is contested, in proportion.** A realm's
influence in a province is its sources there (a post, a home hub, a marriage),
multiplied by its trade network (1 + 0.15 for every hub held or post kept: its
trade goods), its ruler's skill in trade (stewardship and diplomacy) and its
relations with the province's ruler (half again in a married house's land). Its
share is its influence squared over the sum of everyone's squares, and a realm
under a tenth of the leader's influence takes nothing. Equal influence splits
evenly; twice as much takes 80%. This replaced round 3's 60/40 split, which gave
the second trader a cheap 40% however little it had put in (the author).

*(kill gate, round 3)* **Building is cheap enough to pay** (6 gold a level of
wealth; at 15, a level took twenty to forty years to pay back, and good play
did better without building at all). **Rivals are stronger:** half of them play
strategically, by the same rules as the player; with weaker rivals, strategic
play reached the top three in a fifth of runs whatever the bar. **Rum holds the
central plateau** (Aksaray and Amorium added: with two provinces, one lost
battle left it one), and **the Turks raise twice the riders** from the same
land. **Fewer armed pilgrims** reach a latin Jerusalem (1,000 a summer, up to
5,000 above its levy), until the military orders of the holy-war frame replace
them.

*(kill gate, round 10)* **The bar is raised again: the top quarter.** A win
needs Legacy of 1.1 or more and a rung in the top quarter of the ladder. With
wars that end when decided and a realm that acts every half-year, strategic
play won 41% at the top third.

Targets (the author, round 2): about 30% of **strategic** play wins and about
10% reaches the top three rungs (they described careful play until then).
Building tall pays inside good play but never wins alone; wide expansion with
no depth behind it is not viable either. Jerusalem is the hardest house; Rum
is hard. **Strategic play wins more than both
careful and aggressive play on most houses. Sitting still loses unless the
realm goes heavily into trade and diplomacy.**

## Systems, in one line each

- **Map:** about 120 provinces in about 25 regions, built from Natural Earth
  data with Imperator's map builder. Map modes show Held, Bound, Sway, faith,
  culture and trade.
- **Military:** armies are a mix of unit types. A battle is three or four
  orders (deployment, the reserve, press or withdraw) resolved by one resolver,
  which auto-resolve also uses. Sieges last several turns and cost supplies on
  both sides. Chance moves numbers and never decides what beats what.
- **Innovations:** a small pool per era. They spread from province to province
  over several turns. Nothing is bought in one turn.
- **Trade:** a handful of hubs (Venice, Constantinople, Alexandria, Baghdad,
  Bruges, and others) and the routes between them. Holding a hub brings money
  and Sway. Watch this one: Cradle found trade was a balance trap.
- **Diplomacy:** marriages, alliances, tribute, truces and claims, all
  remembered.
- **Cities and nations:** each province has a set number of building slots. A
  realm's laws (succession, how it raises troops, faith) shape what authority
  costs.
- **Characters:** the ruler, the heir, their spouses, and a council of five:
  marshal, steward, chancellor, spymaster, and chaplain or vizier. The drama
  comes from the council's loyalty and from succession, not from a cast of
  hundreds.
- **Events:** drawn from a deck in which no authored line repeats in a run
  (Divine Mismanagement's deck), from the first commit.
- **Playable houses:** 6 in the vertical slice, picked for different
  difficulties. Every other state is a rival on the same rules.
- *(kill gate)* **Defence has its own levers.** Walls on a threatened border,
  and mercenaries bought with gold while at war. Without them a small realm
  next to a large one had nothing to do but wait to be eaten: Castile lost its
  capital within 20 years under every policy.
- *(kill gate)* **War wears a realm out.** After a war ends, neither side may
  start another for four years, and a peace gives the winner one province (two
  after a crushing war). A capital has stronger walls and its defenders fight
  harder. Without these, more than half the realms of 1100 were gone by 1200.
- *(kill gate, round 2)* **Trading posts abroad.** A realm at peace with a hub's
  holder, within four provinces of its own land, may buy a post there (60
  gold). A post pays income and sways the hub and the land around it. It is
  lost in a war with the hub's holder. A realm keeps one post, plus one for
  every three points of the ruler's diplomacy and every 40 of authority. A
  home hub sways its neighbours only while the realm keeps a post abroad:
  owning a port is not trading.
- *(kill gate, round 2)* **Fear of the fast-growing.** Each province annexed
  adds one to a realm's infamy (a realm bound adds a half), and infamy fades by
  4% a turn. When it attacks, each neighbour may stand with its victim, with
  a chance of 8% per point of infamy, up to half.
- *(kill gate, round 2)* **Vassals plot together.** When one vassal breaks free,
  each other vassal under loyalty 45 may go with it (an even chance). A vassal
  answers a call to war with a chance equal to its loyalty.
- *(kill gate, round 2)* **Gold into authority** is 30 gold for 5 authority. At
  20 gold for 2 it was a trap that no strategy should take.
- *(kill gate)* **Steppe peoples raise more riders** from the same land (Turks
  and Cumans, 1.5 times). **A latin Jerusalem is sent armed pilgrims** every
  summer, and a call for help can bring two latin realms to its defence.

## Kill gate (Stage 2): the claims to test

The kill gate is a numbers-only model of the 1100 map, with fixed policies and
seeds and no screens. It must show four things:

1. **Tall** (develop and trade), **wide** (conquer) and **dynastic** (marry and
   make vassals) play each win on some seeds, and none of them dominates.
2. Over-reaching realms crack at succession at a measured rate, and careful
   play is not starved.
3. Most runs still face a crisis in their last third.
4. The map changes with the player passive. Rival states grow, fall and fight
   each other on the same rules.

If authority does nothing that holding a large army would not also do, the
core is wrong and the spec comes back before any code.

## What carries over and what does not

| Carries over | From |
|---|---|
| Shape B (ES modules, bundled); phone first, offline, installable | the stable's constraints |
| Real-geography map builder | `Imperator-of-Rome/tools/` |
| One battle resolver for fought and auto-resolved battles | `Free-Company` `resolveRound`, `Vikingr` shield-wall |
| Diplomacy that remembers | `Football/src/engine/negotiation.js` |
| Succession and dynasty | `Knight-of-Adalia-` `dynasty.ts` |
| Heraldry for each house | `The-Lists/src/engine/heraldry.js` |
| An event deck that never repeats | `Divine-Mismanagement/src/engine/deck.js` |
| Large packed saves | `Football/src/state/codec.js` |
| A ladder of rival bodies scored by one function | `Dinosaurs` (standing) |

**What is new:** many states on one map, each run by the same rules; a dynasty
across generations; and painting the map as a record, not just a means.

**What does not carry over:**
- real-time battles of any kind;
- a single technology tree across eras;
- a cast of hundreds of characters;
- any server or online play.

## Risks

1. **Scope.** This is the largest build in the workshop. The kill gate decides
   whether it goes on.
2. **Rival states.** They have to be competent and fast on a phone while
   playing by the player's rules. This is the hardest code in the project.
3. **The snowball.** If the authority brake is too weak, the late game is a
   cleanup. If it is too strong, careful play is punished.
4. **The writing load.** Events are the drama, and drama costs words.
5. **The interface.** A map game at 390px. Look at it on a phone from day one.
6. **History.** Real rulers start each era and heirs born in play are
   generated. The history is checked before it shapes a number.

## Decisions

| Date | Decision |
|---|---|
| 2026-12-05 | **An old custom needs the crown's hold to leave.** Told that a rival under partition with 8 provinces or more leaves it, so Norway, a giant in 10 of 24 runs, had changed law in 6, the author: "Yes, it should stay longer. But not be stuck. Maybe we look at a cultural level where certain things have to happen before the change happens. Like how centralized authority is, or how much power the crown has, similar to CK3." Built on that word with these details, recommended and his to change: leaving partition or seniority for the eldest son's law or designation needs Roman and canon law or the madrasa, authority 25 above its load, and 15 years on the throne (a ruler of 1100 counts from 1100). Going the other way needs none. One rule for the player and every rival (`laws.js holdOf`); the Family page shows the three as a checklist. Measured (`tools/_hold2.mjs`, passive player, 4 houses, 10 seeds, 33 runs reaching 1150): old-custom realms that grew to 8 provinces kept their custom to 1150 in 85% of 100 (65% of 103 before), and those that left did so a median 22.5 years after growing (15.5 before); a hold of 10 and 10 years kept 77%. |
| 2026-12-05 | **Norway's custom is partition.** Told that the laws split the realms that split historically and leave the giants of 1150 alone (6.6 ±0.3 realms of 8 or more with the laws, 6.5 ±0.3 without, 31 runs each), and that Norway, under the eldest son's law by judgement, was a giant in 11 of 24 runs, which history does not support, the author: "Yes, Norway should be partition." Checked before it shaped a number (`docs/HISTORY.md` §8): until the 13th century all of a king's sons had an equal right, Magnus Barefoot's three sons shared the kingdom from 1103, and the civil wars began in 1134. Joint kingship is modelled as partition, the nearest of the four laws. Built with step 1, the laws. Also built with it, tuned and not sourced: births 0.25 → 0.4 a year and a married grown heir's children (FRAME-envoys, step 1 as built). |
| 2026-12-05 | **The family, laws and deals frame approved (`docs/FRAME-envoys.md`): laws first, then the family's acts, then deals; partition gives at most two shares; houses start with their custom; deals without dice.** Offered the frame's four open points, the author chose each recommendation. Order: "Laws, family, deals (Recommended)", each step measured before the next. Partition: "Two shares, 1-2 provinces (Recommended)": at most two younger grown sons each take one or two edge provinces as a realm bound to the eldest, who keeps the capital and at least half. Customs: "Yes, as history says (Recommended)": Castile and Rum start under partition, Hungary under seniority, Byzantium and Jerusalem by designation, Sicily by the eldest son, and the difficulty fit re-tunes them (lines still unchecked in `docs/HISTORY.md` §8 are checked before they shape a number). Deals: "Always, no dice (Recommended)": a deal the house's sheet says they would accept is accepted, and rivals use the same reckoning. |
| 2026-12-05 | **Succession laws: each realm's custom of 1100, changeable; partition makes a younger son's share a realm bound to the eldest; built with the family.** After the new map's measurement (small realms still fall: 56.5% of the realms of 1100 alive in 1150), the author: "Another thing we could do is have realms break up more often. Actually that could go hand in hand with adding the law changes, like succession and inheritance, etc. that links well with increasing the family aspect of the game". The SPEC has named succession law since the first draft (winter: "the heir's marriage and education, and the succession law"; nations: "a realm's laws (succession, how it raises troops, faith) shape what authority costs"); it was never built. Offered fixed customs, partition alone, or customs that can be changed, he chose "Customs, changeable (Recommended)": each realm starts with its custom of 1100 (partition, seniority, designation, the eldest son; which realm holds which is checked into `docs/HISTORY.md` before it shapes a number), partition shares the land among grown sons, and changing the law costs authority over several years and angers those who lose by it; one rule for rivals. On a younger son's share: "Bound to the eldest (Recommended)": it starts as the eldest's vassal and counts a third in Legacy, as bound land does, and breaks away if its loyalty falls. On the order: "With the family work (Recommended)": war pace is finished and the houses re-measured on the new map first; laws are framed with the family and the deals (`FRAME-envoys.md`, task 63) for his approval. |
| 2026-12-05 | **A new map: the empty land filled with the peoples who held it, and the oversized provinces split.** The author, after the first century: "There is definitely some land that we have greyed out that should be playable. Taking them away forces smaller realms to fight their larger neighbors instead of building themselves up. We should both increase the number of provinces total, and the current land covered by provinces." Half the land in the frame (15,331 of 30,209 tiles) was unclaimed, on his word of 2026-11-29 that one province should not cover the empty north; the steppe was one province ten times the median. Offered filling only (about 155 provinces), filling and splitting (about 170 to 190) or counties everywhere (230 to 250), he chose "Fill and split (Recommended)": new provinces and realms of 1100 where people lived (Irish kingdoms, Norway's north, Finns and Balts, Volga Bulgars, Alans, the Hejaz, the islands, the steppe as hordes), the oversized provinces split, true desert left unclaimed. Every house is re-measured on it. He was told a game begun on the old map keeps it; built instead, a save is carried onto the new map when it loads (one map, one set of rules; FRAME-map2, "A game already begun"). `docs/FRAME-map2.md`. |
| 2026-12-05 | **Rivals grow too fast: the new map first, then measure.** The author: "by 1150, I am surrounded by giants". Measured (60 centuries an arm): 59 realms in 1100, 41 by 1125, 33 by 1150, five or six of 8 to 15 provinces, the same with the player passive; the rest between wars is not the cause (43.4 against 41.3 realms in 1125 at four years' rest and at one). He chose "Map first, then measure (Recommended)": if more than a quarter of the realms of 1100 are still gone by 1150 on the new map, small realms are made to hold harder (a bonus at home and a protector), for every realm alike. Measured on the new map (60 passive centuries): 46.3 ±0.9% of the realms of 1100 alive in 1150 (45.0 on the old), so the rule was built (FRAME-map2): a realm of one or two provinces fights at 1.3 times its strength at home and its towns hold a siege half again as long, and a protector may stand with it against a realm twice as strong; the player is asked by a card that costs nothing to refuse. With it, 56.5 ±0.7% alive in 1150. Stronger numbers do not raise it (60 to 62% on 12 runs): the realms fall to wars they cannot win, not to sieges. |
| 2026-12-05 | **An ally's call can be refused while at war or just after a succession, and war wears a realm.** The author: "Too many wars quickly are my problems." His save, 1145 to 1161: six wars in sixteen years, three lost; two his own, three allies' calls he answered, one with a holy war; two wars in the whole century were declared on him. Good play is at war on 47.7% of half-years. He chose "Both": an ally's call refused at no cost while already at war or within two years of a succession, the card showing his wars, his authority against its load and the odds; and war-weariness, every half-year at war wearing the realm until levies thin and loyalty falls, rested away in peace. One rule for every realm. `docs/FRAME-pace.md`. |
| 2026-12-05 | **Diplomacy by deals, as in Total War, and a family to act with.** The author: "what we should add is more to do with family, a more deliberate diplomacy page (like total war). I didn't do much with diplomacy, so it needs to be more." He chose "Full: deals and a family (Recommended)": a deal built from both sides (gold, yearly tribute, a province, a child's marriage, a pact, an alliance, a trade charter, joining a war on a named foe, becoming bound), read before it is sent ("they would accept", what more they want, and why), the same offers made by rivals; and children married, the heir's tutor chosen, grown children given posts, the heir named among sons. `docs/FRAME-envoys.md`. |
| 2026-12-05 | **Pages are split so nothing is far down.** The author: "I feel some of our pages are too full, you have to scroll way down to find what you need, like trade posts for an example." Measured at 390 px in 1150: the envoys 6.8 screens, the court 4.8, trade 4.6 with the posts at screen 3.5. Screens only; no rule moves. |
| 2026-12-05 | **A century takes about half an hour, in one sitting: the length budget is met many times over, and yearly turns are not needed.** Asked how long the first century took (Hungary, won at rung 5 of 18), the author: "It took me like 30 mins". DESIGN §11 budgeted two minutes a turn, nearly seven hours a century, and kept yearly turns as the fallback if a century ran past three or four sittings. Thirty minutes over 200 turns is about nine seconds a turn. The fallback is dropped; "Wait a year" stays as a convenience. The question Phase 2 now asks is the opposite one: whether a turn holds enough to decide (FRAME-PLAYTEST1). |
| 2026-12-05 | **The end of the century is a screen of its own, and the game stays readable after it.** The author, on the playable build after a finished game: "I can't save a code from here or look at the chronicle showcasing my game or anything. There should be a fanfare and congratulatory screen showing me some stats and my map painted in my victory!" Built: after the end the tabs are The end, Chronicle, Houses and the menu (saves, codes); the end screen paints the realm in the house's colour (a fallen house: as its last landed ruler left it), shows Legacy and rung against what a win needs, provinces at the start and end and at most, wars and battles won and lost, wealth built and grown, buildings, walls, advances, posts, reigns, and settles each aim as met or not; a won century plays a short herald's fanfare once and lets gold and vermilion petals fall (none where the device asks for reduced motion). Numbers from the engine (`view().summary`). |
| 2026-12-05 | **A "Wait a year" button, not "carry on"; matters never lapse while waiting; pact offers stay cards.** Offered a "carry on" that would play turns until something new arrived (it skipped 43% of turns), the author: "I'm not sold on it. How do things like buildings, development, walls, and troops get purchased then? Maybe an auto button to skip 2 turns so players can use it to speed through some money saving/build up turns or something. I don't want the game to feel skipped." Measured after: on 85% of the turns "carry on" would have skipped (660 of 779, 12 centuries), good play bought or ordered something. Built instead: "Wait a year" ends this season as planned and plays the next with no new orders, only if nothing then needs the player (a card, a matter due, a war begun, land threatened); 67.2 ±1.1% of waits play both seasons (1,790 turns). Letting matters take their marked answer while waiting: "No". Pact offers stay cards: "Yes they should". The realm sheet and the century tally were built as framed (`FRAME-century.md`). |
| 2026-12-04 | **The succession card stops the year only when a province could rise; a quiet succession gets a different card with a small boost.** Round 15 counted 196 succession cards over 60 strategic centuries (10 seeds a house, on 577637e): 137 (70%) had no province with any chance to rise, so buying the oaths, granting to kin and riding the realm all ended the same. Asked whether the card should stop only when something is at risk, the author: "I guess, but I also think having the chance to get some small boost when you succeed into the throne would be helpful. So maybe when it's not at risk, the bonuses or the card is different". The at-risk card stays as framed. For a quiet succession the author chose, of four offered, a free pick of three boons ("Free pick of three"): a crowning feast (+3 authority), charters for the lords (+10 loyalty everywhere) or the old ruler's hoard (a half-year of the land's dues). Built (`FRAME-crown.md`, addition of 2026-12-04; DESIGN §23); the sizes are first guesses, measured in round 17. |
| 2026-12-04 | **If the trade road puts Byzantium over the ceiling, Byzantium is given a handicap; the road is not narrowed.** Round 16's fit (200 seeds a house) read Byzantium at 34.0 ±3.3% with no cut, against 20.0 ±2.8 before the road. Asked what should give if the gate reads it over 35%, the author chose "Handicap it": a standard cut, as Castile, Sicily and Hungary have, fitted by `sim/hard.js`. |
| 2026-12-04 | **Objectives may cost good play a little.** Round 15: steering toward three objectives costs strategic play 2.8 ±1.0 points of wins (200 seeds an arm). The author accepted the cost ("Accept the cost"): ambition has a price. It is measured each round, and raised again if it grows past about 5 points. |
| 2026-12-04 | **Founded thrones keep their spread.** Round 15 (50 thrones × 40 seeds, 16,000 runs): 10 thrones win over 35%, 28 under 10%. The author chose to leave it ("Leave the spread"): a founded throne is a sandbox, and the creation screen shows its difficulty. The floor and the ceiling bind only the six houses of 1100. |
| 2026-12-03 | **The succession and revolt cards, as framed.** `docs/FRAME-crown.md`: when the ruler dies, a card before the shock lands offers buying the oaths (gold halves the shock in the provinces paid for), granting the likeliest risers to a kinsman as one bound realm, or riding the realm (the whole army meets the risings, at war too, and each put down adds authority; armies in the field stand still a half-year). When provinces rise, one card for the half-year's risings offers putting them down (as before), treating with them (gold and 2 authority) or releasing them as bound realms. Rivals answer the same choices by their policy. The author: "Approved!" Prices are first guesses, tuned with round 15. |
| 2026-12-03 | **A loser too weak to bargain gives what is asked; a stronger one's bargain comes on a card.** The author's playtest, Jerusalem, 1103 and 1106: twice a realm of one province (the Banu Ammar, then Damascus) "would not give all you asked: tribute instead". "2 wars in a row, I was denied the lands of a 1 province realm and given money. Bro, you are too weak to make demands! You should only be able to make counter offers like this if you are above a certain power ratio. And the one who made the original demand should be able to either accept or continue the war". The cause: land asked past the war's score was cut to what the score buys, with no word from the player; a one-town realm's town is all its wealth, so the score bought none of it. Taken (`war.js canHaggle`, `peaceOffer`, `resolveTerms`, `resolveHaggle`): a beaten realm under `D.peace.haggle` (0.5, taken as the default; the author's to change) times the winner's strength gives the land asked, whatever the score, from the land that can be asked at all (held, besieged, or on the winner's border; a capital only when held or besieged and little else is left). One rule for every realm: a rival beating a weak realm, or a weak player, takes the richest land within reach. A loser at or above the ratio offers what the score buys, or tribute, on a new 'haggle' card: accept it, or refuse and fight on while the war has time left, asked again when the player leads by `D.peace.again` more. Gold offered to buy land back is unchanged. Measured on 120 strategic centuries (20 seeds × 6 houses): strategic wins 32.0% with the rule and 32.0% without (±4.3); crusades and jihads unchanged. Two tests hold both paths. Not yet in a gate. |
| 2026-12-03 | **Good play reads the crown before a war; trade is capped; houses start on even terms.** Kill gate round 13 (33,600 runs): merchant play won Byzantium 54.0 ±3.5% and Sicily 48.5 ±3.5%, over the 35% ceiling, where strategic play won 12.0 and 27.5; taking war away from strategic play added 41 and 21 points there. A trace (Byzantium, seed 1) showed the strategic bot at war in its first winter, then three rulers dead by 1107 and 7 provinces and 2 vassals lost at the third succession; the merchant bot, with the same deaths, lost nothing. Put to the author: teach the bot to read the crown's warning first; or teach it and cap trade on Byzantium and Sicily in the same round; or leave trade as it is. The author: "2, I also noticed starting as Byzantium, you already have a fair bit of trade income to start with. May be an unfair advantage, however it has more soldiers so it may need it. Either way, every kingdoms should start with similar incomes if their Levy's need payment". Measured at the start of 1100: levies are not paid (only men-at-arms are, and no house starts with any). Gold a half-year for each thousand of levy: Byzantium 1.63 (9.0 of its 39.0 from trade), Sicily 2.3 (8.8 of its 12.5 from trade), Castile 1.1, Rum 0.95, Jerusalem 1.17, Hungary 1.18. The two houses over the ceiling are the two that start with trade. Taken: (1) good play makes no war while the crown's warning shows (`policy.js crown`, `authority.js crownNow`, the same reckoning the player sees). Then measured on Byzantium and Sicily, 40 seeds a setting: the merchant road wins through the Legacy of its posts' sway, not their gold. Capping a realm's trade gold at its land's dues left merchant Byzantium at 55%, and at half of them 67.5%, and would cripple Venice and Genoa; counting swayed land at 1/8 instead of 1/4 brought merchant Byzantium from 57.5% to 37.5% and Sicily from 35% to 27.5%, good play inside the noise. Put to the author with that, and whether starts should be evened, given that levies are not paid and Byzantium's good play already wins 12%. The author chose "Sway counts 1/8 (Recommended)" and "Leave starts as they are (Recommended)". Taken: (2) `D.swayWeight` 0.25 → 0.125; no cap on trade gold (`realm.js landIncome` stays, split from income); (3) no change to the starts. |
| 2026-12-03 | **The crown warns before a succession breaks the realm; a child heir gets a regent.** The author's Byzantium save, winter 1146: Leo died at 46, his son John was six months old, and 11 of 15 provinces broke away in one turn (the load was 2.6 times the heir's authority, so loyalty fell by 60 everywhere but the capital). The rule did what it was built to do, but the only warning was on the Family screen, and it worked the shock from the dying ruler's authority, not the heir's: it would have said about 35. Asked whether the warning should show on the main bar: "Yes, on the crown (Recommended)". Built: the crown chip is marked when a succession now would break about one province or more away, and the grip sheet opens on what the death would cost (the heir, the fall in loyalty, how many would rise and how many the army could put down, the provinces most at risk). The warning and the rule share one formula (`heirBase`, `shockOf`, `successionRisk` in `authority.js`). Measured on 72 bot centuries (6 houses × 3 styles × 4 seeds, 230 player successions): predicted 211 provinces lost, 234 lost; the 38 marked successions lost 5.7 each on average, the 192 unmarked 0.09 (4 of them lost two or more). Asked whether a child heir should get a regent, with six grown kinsmen passed over: "Regent softens it" (offered as: a grown kinsman rules as regent until the child is 16, roughly halving a child's penalty, with a risk that the regent takes the throne). It changes the authority core, so it is built beside the rival bargaining and measured as round 14 before it reaches the game. Built (held branch): when the heir is under 16 and the house has a kinsman, the kinsman rules as regent until the heir is of age; the heir starts with half the gap between a child's authority and a grown heir's closed (+6.5: `regency.aid` 0.5), and each year of the regency the regent takes the throne with chance `regency.seize` 0.03 (an infant's sixteen years: about 39%), as a kinsman succeeding, the child set aside. The same rule for every house. |
| 2026-12-03 | **Rivals bargain when they lose, as the player does.** Rivals that lost gave whatever was asked; only the player could buy land back or refuse. Put to the author: should a rival the player beats bargain too, as a counter-offer the player answers on a card, or only among rivals, or decided by the rival with no card? The author chose "Yes, as a counter-offer (Recommended)". Taken (`policy.js yield`, `counter`; `war.js resolveCounter`): every beaten realm answers the winner's terms by one rule. It fights on when the peace was decided by the score alone, the war has time left and its strength is at least the winner's (`D.peace.refuse` 1); else it offers gold for the richest land asked that its treasury covers, keeping `D.peace.reserve` (15) gold, at the player's price (`D.peace.ransom` 15 a level of wealth); else it gives. Against the player the offer comes on a 'counter' card: take the land, or take the gold for the provinces offered and the rest of the land. The gold is set aside when the offer is made, so the rival cannot spend it first. A rival winner takes the gold when the land would carry it past its authority, else the land. Counted on 18 strategic centuries: rivals refused the player's terms 26 times in 189 peaces; 7 counter-offers reached the player; rivals bought land back from each other 5 times. A reserve of 60 first left buy-backs at 3 in 18 centuries: beaten rivals are poor (median treasury 34 gold, 90% under 73). Not yet in a gate. |
| 2026-12-02 | **A ceiling of 35% for every house; truces of five years; holy wars keep the land held.** After the difficulty refit on the round-13 rules (strategic play, 200 seeds an arm): Castile 46.5%, Hungary 34, Sicily 33.5, Rum 24.5, Byzantium 14, Jerusalem 13. Put to the author with a recommendation for each: (1) a ceiling near 35% for every house, cut as Sicily is; (2) the truce with the realm just fought at five years, not ten, to match the two turns' rest; (3) holy-war peace talks keep their rule, each side keeping the land it holds. The author: "1. Yes 2. Yes 3. Yes". Taken: (1) `D.houseCeil` 35: `sim/hard.js` cuts a house over it at standard to win `D.ceilAim` 33, and its harder levels step down from that; Sicily's own `standardWin` (30) stands; (2) `D.truce` 20 → 10 turns; (3) no change. |
| 2026-12-02 | **Wealth's upper levels cost more.** The author's Rum save showed nearly every province at the wealth cap (6) by 1158. Measured on 6 centuries: 44% of provinces at the cap by 1150 and 67% by 1200 (mean wealth 2.2 in 1100, 5.2 by 1200), the same before research and buildings: realms bought every level once their income grew. Put to the author: much steeper, steeper still, a little steeper, or leave it. The author chose "A little steeper". Taken: each level past 2 costs half a step more (`D.buildSteep` 0.5, `realm.js buildPrice`): levels 4, 5 and 6 cost 36, 60 and 90 gold, against 24, 30 and 36. Measured: 14% at the cap by 1150, 47% by 1200; mean wealth 4.9 by 1200. |
| 2026-12-02 | **Trade is a deeper, slower investment; a diplomacy screen with alliances and pacts; twice the court matters, with chains; councillors live longer.** The author's playtest: "There should be a diplomacy screen for alliances, non aggression pacts, etc.", "Council members die too frequently", "Trade feels maxed out very early, because I can only do so much, then it's empty. I'm thinking maybe we need to reduce the impact of its gains early, and make it a deeper investment with things like more upgrades or something", "We need more court matters, it was just a co start repeat of the same ones". Put to the author with a recommendation for each. Trade: "Both, but have the ships or caravans be upgrades for the routes, not units you assign. Maybe 2 levels there? Maybe the second upgrade improves the protection of your caravans/ships as well." Taken: a post grows through three levels (post, fondaco, quarter; 60, 120, 200 gold; a new post sways half what a post did, a quarter 1.6 times; the quarter needs a trade advance), and a route takes ships (sea and river) or caravans (land) at two levels (80, 160 gold; the realm's share there ×1.25, ×1.5; the second keeps 30% paid while the route is cut, halves piracy on its ventures there and returns 75% of a stake when cut). Diplomacy: "Alliances and pacts (Recommended)": an alliance (each joins when the other is attacked; refusing costs authority) and a non-aggression pact (no war for ten years; breaking it costs authority and makes neighbours wary), offered, accepted and broken by rivals by the same rule, on one screen of every neighbour's attitude, ties, truces and pacts. Matters: "Double them, and chains": about 22 kinds drawn from the realm's state, each a few times a century, and some answers seed a later matter. Councillors: candidates are 25 to 45, and the risk of death starts past 60 (12.9 deaths a century became 6.5). |
| 2026-12-02 | **Peace talks: the war's score buys the terms.** The author's playtest: "My war against Genoa, as well as my war against Croatia ended with tribute rather than land ceded because I hadn't taken their provinces, despite not getting the chance to finish my siege. I think peace talks should be negotiated, not just options to take." The cause: a war ended as soon as one side led by the war score, a won battle counted toward it, and the terms could take only land already held. Put to the author: the score buys terms, with a counter-offer and the choice to fight on; or only add fighting on; or full haggling over several turns. The author chose "Score buys terms (Recommended)". Taken (`war.js peaceOffer`, `within`, `resolveTerms`): a province is priced by its share of the loser's wealth, at `D.peace.held` of it when held, `D.peace.open` when untouched, and between them by the siege left when besieged; only land held, besieged or on the winner's border can be asked for. Binding costs `D.peace.bind`; tribute is always given. A demand within the score is given; past it the loser gives the richest part of it the score covers, or tribute. A war decided by the score alone may be refused, and is offered again when the winner leads by `D.peace.again` more. Rivals price and fight on by the same rule (`policy.js fightOn`). Holy wars keep their spoils as before. Saves go to version 4. |
| 2026-12-02 | **Spare authority pays.** Kill gate round 12 (31,200 runs) found authority worth 0.4 points of good play's lead over the blob (+31.5 with it, +31.1 without), from 10.1 in round 9. It still kept realms alive (survival +7 to +9 points) and let wide play win (12.5% with it, 6.3% without), but careful play won 8.0% with it and 16.5% without: keeping within one's means earned nothing. Put to the author: spare authority pays (a realm whose load sits well under its authority grows faster and its provinces are more loyal), or leave it, or make over-reach crack harder. The author chose "Spare authority pays (Recommended)". Taken: a province grows faster by `D.grow.spare` times the share of its realm's authority that its land leaves unused (`tech.js spare`); loyalty already rose with that room (`D.loyMargin`). Nothing with authority switched off. |
| 2026-12-02 | **Sicily outside the tutorial is cut to about 30%.** Round 12: strategic play won 83.5% on Sicily and reached the top three in 69% of runs; without Sicily the top three was about 12%, near the author's 10%. Put to the author: Sicily's standard game outside the tutorial starts at today's Hard cut, sized to land near 30%, with Hard and Very hard stepping down from there; or leave it easy; or weaken Sicily's map for the tutorial too. The author chose "Standard = today's Hard (Recommended)". Taken: `D.standardWin` (Sicily 30); `sim/hard.js` sizes Sicily's standard cut to it and its harder levels from it (half and a quarter of 30); `turn.js newGame` applies it to a game of Sicily that is not the tutorial, a founded house or a lord. The tutorial is the uncut game. |
| 2026-12-02 | **Peace talks for the loser too.** The author, on the build with the new talks: "I tried the latest html you sent me and the peace talk is still the old system." The talks ran only when the player won a war it led. Two other paths still ended the old way: the war screen's button ("Make peace as the war stands: who holds the most land takes it"), and every war the player lost, where the winner took land with no word from the player. Taken, on the author's earlier word ("peace talks should be negotiated, not just options to take"): a winner beating the player names its terms on a card (`war.js resolveDemand`). The player gives them; buys back any province asked for at `D.peace.ransom` gold a level of its wealth, as far as the treasury goes; or, when the peace was decided by the score alone, refuses and fights on, asked again when the winner leads by `D.peace.again` more. The war screen's button now says what it brings: talks where the player leads, the winner's terms where it trails, a white peace where neither side does, and a holy war's spoils as before. Rivals that lose give the terms (the bot answers `accept`); buying land back and refusing are not yet measured as a policy. |
| 2026-12-02 | **Saves in the player's account.** The author: "The save file didn't work very well. Maybe it's because of the html through the chat." A page opened from a chat's file viewer cannot be relied on to download or pick a file, and pasted codes were cut short twice. Taken: the game is also published as a private page on claude.ai (the embed build), where it keeps its autosave every turn and three slots by hand in the player's account (`src/ui/cloud.js`, `data/users/<id>/saves/`, which nobody else can read). Continue takes whichever save is newer, the browser's or the account's, so a game started on a phone continues on a computer. A save file goes through the page's host where there is one; pasting a code has its own sheet, since such a page cannot show the browser's prompt. Elsewhere the game saves in the browser, as before. |
| 2026-12-02 | **Two turns' rest between wars, not eight.** The author, on careful play earning nothing from authority: "the whole point of the game is to expand and grow, not sit and wait. Also I think waiting years between wars is unrealistic and boring. 1 or 2 turns max tbh." Taken: `D.rest` 8 → 2 (a realm may declare its next war two half-years after a peace). The truce with the realm just fought (`D.truce`, ten years) stays. Careful play's lack of reward is not a fault to fix: the game rewards growth. |
| 2026-12-02 | **Every house wins at least 10%.** The author, on Jerusalem winning 2%: "We definitely need to get that closer to 10%. I think 10 should be our minimum." The floor is for strategic play on a house's standard start. |
| 2026-12-02 | **The holy war elects its leader.** The author, on the answer to a call barely mattering: "I think the top 4 influential houses of the religion should be offered a vote between them and 2 other leaders to be the war leader. Then if the player is voted in, based on relations, influence, and martial, they lead the combined army. Otherwise their forces actually leave for it." To be framed and built (`docs/FRAME-holywar.md`). |
| 2026-12-02 | **A ledger, not a ladder.** The author, on a screen of every house's standing: "This needs to be involved. I almost see a screen similar to HOI4 working better than this." Read as Hearts of Iron IV's ledger: every house compared on tabs (standing and Legacy, land, armies, wealth and trade, faith and influence), sortable, the player's own row marked, each house opening to its detail. |
| 2026-12-01 | **Wealth grown since 1100 counts toward Legacy, at half weight; every realm raises a building only from gold it can spare.** Kill gate round 11 (30,000 runs) found step 3's slots cost good play 11.6 ±1.5 points: the bot raised a building whenever it had 25 gold spare, ahead of walls, troops and posts. With every realm keeping 80 gold after raising (`D.raiseSpare`), buildings were neutral to good play (+1.1 ±1.3, 360 paired runs), and making them half again or twice as strong moved nothing (+1.1 ±2.1, −0.3 ±2.1): Legacy counted each holding at its 1100 wealth only, so wealth built at home bought armies and never counted in itself. Put to the author: (1) leave buildings a slow, modest lever, or (2) count wealth grown toward Legacy at half weight, which changes the win rule and is re-measured. The author: "I agree, go with 2". Taken: a province is worth its 1100 wealth plus half of every level gained or lost since (`D.grownWeight` 0.5, `legacy.js worth`), held, bound and swayed alike. This revises the round-2 rule that wealth built at home raises income and levies, not Legacy; the author's rule that sitting still loses is measured against it. |
| 2026-12-01 | **Step 3 built on the buildings frame's defaults.** Told "If you don't [answer], I'll leave the win rules as they are and start step 3 (research and building slots) on the defaults in the buildings proposal", the author answered the two other questions ("1. I agree 2. I agree") and left these. Taken on that, and his to change: development stays one number that also grows on its own; two to five slots a province (two, one more at wealth 3 and at 5, one for a capital or hub); eighteen kinds of building, built with research. "About seven [advances] learned over a century" read as the player's realm: strategic play learns 7.5 in the centuries it lives through (24 centuries); rival realms, most of them small, about 3.5. `docs/DESIGN.md` §21. |
| 2026-12-01 | **A win needs the top quarter of the ladder; authority's weight waits for step 3.** Kill gate round 10 (27,600 runs) had strategic play winning 41.0 ±1.4% and reaching the top three in 24.2 ±1.2%, against about 30% and 10%; war levers and stronger rivals moved neither past the noise, and a higher Legacy bar did not bind. Put to the author: (1) a win needs a rung in the top quarter of the ladder, not the top third (5 of 18 houses, not 6; 33.9% on 180 paired runs, against 40.0%), the top three left at about 23% as the elite tier, and Hard mode carrying the 30% for who wants it; (2) authority's share of good play's lead over the blob, down from 10.1 points to 2.5 with the new turn, left untuned until research and buildings are in and it is measured again. The author: "1. I agree 2. I agree". Taken: `D.ladderTop` 1/3 to 1/4; the screen says what a win needs from `view().winNeeds`. |
| 2026-12-01 | **One kind of turn; armies on the map; research; a council that runs itself; more buildings.** The author: "I want to change the turn structure. I don't like the 2 turns where you can't do anything but the specified actions. I like a more CK3 or Knights of Honour feel, mixed with risk or civ battles/tech research. I want the council to not feel like a pain to always have to remember not to forget to change if I need certain actions more than others, but that's tough to do, even CK3 suffers there." On `FRAME-turn.md`: "Go with defaults, except armies move up to 2 provinces a turn and 3 of just cavalry. Also 5 techs per branch, and an average of 7 trucks [techs] learned over a century." Taken: every half-year turn offers everything the realm can do, and the season changes conditions, not the menu; armies are pieces on the map, moving up to two provinces a turn, three for cavalry alone, with odds shown before a battle; twenty advances, five in each of four branches, about seven learned in a century, cheaper where a neighbour or partner has them; councillors act on their own judgement, and an order ends itself when its goal is met; matters wait in a tray. Built in three steps (`FRAME-turn.md`): the open turn and council first, then armies, then research. The same message: "And I think we build more building types, like CK3 or [EU4] where each province gets between 2 and 5 building slots for special buildings (some cultural, but also I like the idea of building up the development level like we currently do to increase income, pop growth, levy growth, etc." Proposed in `FRAME-buildings.md`, to be built with research. This supersedes the SPEC's "Per-turn decision" (winter the court, summer the campaign). |
| 2026-12-01 | **Wars end when they are decided, not on a clock; the border warning tells the truth.** From the playtest, on Sicily: shown "Byzantium masses on the border" in 1101, the author: "Byzantine troops on my border? Of Sicily??" Then, shown a peace with Aleppo that gave nothing while the siege stood 60% done: "And war forced to be a truce after 2 years? Wars feel far too prolonged. Not every war was dragged out over 10 years". Measured first (Sicily, strategic, 20 centuries): 83% of all wars ended at exactly two years, because a war with no land taken in two years was ended in a white peace whatever its sieges stood at; 40% of the player's wars ended that way. Taken, as the reading of both remarks: (1) the white peace comes only after two summers in a row with no battle, no siege pressed and no land held (`D.whiteIdle`), so a siege under way keeps its war; (2) sieges go twice as fast (`D.siegeRate` 0.5 to 1), as most of the period's sieges ended within a campaign season; (3) a battle won counts 0.25 toward the decisive lead of 0.4, not 0.1 (`D.battleScore`), so a field victory and a town end a war. On the same 20 centuries: 30% of wars end within a year, 61% within two, 9% run the full five; white peaces fall to 6% of the player's wars. (4) The warning of a neighbour massing on the border names only a stronger realm, free to make war, whose best prize among its neighbours is the player, by the valuation rivals choose their wars with (`war.js prize`). Byzantium, whose wars are against Rum, no longer warns Sicily across the strait of Otranto at the start. |
| 2026-11-30 | **Hard mode sized to each house; houses for later, listed.** Told that one cut was a real step on Sicily and Byzantium but a wall on Castile and Hungary, with the recommendation that Hard bring a house to about half its standard wins and Very hard to about a quarter, the author: "I agree, size it per house." Then: "Also are there any other guys houses with building later on? We should have a list once this build is usable and play tested." Taken: each house's cut is found by measurement (`sim/hard.js`, `sim/difficulty.js`, `D.hard` shares 0.5 and 0.25) and kept in the save when a game begins, so a later re-measure never changes a game in play. The candidate houses are drafted in `docs/HOUSES-NEXT.md`, to be ranked after the playtest. |
| 2026-11-30 | **Hard mode on every house.** Asked whether Byzantium should have the setting too, the author: "Yea, I think a "hard" mode would be a good feature." Built for every house of 1100 and every founded throne, with Sicily's cuts (25% and 35% of income and levy); not for the tutorial, and not yet for a lord inside a kingdom (his tribute and summons make the same cut a different thing; it needs its own measure). Measured per house (KILLGATE R9): the same cut is a real step on Sicily and Byzantium and a wall on Castile and Hungary. A cut sized to each house is open, put to the author. |
| 2026-11-30 | **Sicily stays easy; a harder setting outside the tutorial.** Told that strategic play wins 73% on Sicily (round 9), the author: "It's fine for the tutorial. But in house selection, when it's not the tutorial and they choose Sicily, include a difficulty increase setting". Built: when Sicily is chosen as a house of 1100, the aims page offers Standard, Hard and Very hard. A harder level cuts the player's realm's income and levy, and nothing else, by 25% or 35% (`D.hard`). Measured on 200 centuries each, strategic play: Standard 71.0 ±3.2% won, Hard 31.5 ±3.3% (the author's target of about 30%), Very hard 19.0 ±2.8% (as hard as Castile or Hungary). The tutorial and founded houses do not offer it; any house can be given it by adding it to `D.hardFor` and measuring it. |
| 2026-11-30 | **The people redrawn: the icon style.** On the first pixel style sheet the author said: "I like the art type and the colors, but the style of people I don't like. Give me 3 other examples we could use instead." Three were drawn (icon, turned, profile; `FRAME-art` §8, `prototypes/portraits/`). The author: "Do the icon ones, but don't make their jaws so pointed, it looks near comical. Then proceed with the next steps". The icon style is the game's portraits: manuscript faces on a gold ground with a roundel in the house colour, the lower face full and rounded. Men of the Greek church and of Islam are always bearded, as men of rank were in 1100; churchmen wear the dark robe of their order. |
| 2026-11-30 | **The core's measures, small houses, the easy roads, the art; the next playable; troops.** The author, on the four open questions: "1. Sure. 2. Sure. 3. Certain roads should best others for each realms situation, but that doesn't mean others shouldn't be viable. Unless it's game breaking, it's fine. 4. I agree, high res pixle is good. Make sure they look good, not comedic or poor quality in any way." Then: "Ok, let's get the next playable version ready. I need a good hours worth of this game to really play test it. I also want to add recruitment of troops, like CK3. It was a good management system for it". Taken: (1) the gate's core table adds authority's work on survival and on wide expansion beside strategic minus blob; (2) a founded house (and a lord) is measured against its own holdings in 1100, not Legacy's floor of 6; (3) a road being best for a realm's situation (Byzantium's merchant road) is accepted unless it breaks the game: a style best on most seeds of a house is no longer a fault by itself; (4) portraits in high-resolution layered pixel art (`FRAME-art.md` B), held to a high bar: nothing comic or crude; (5) the next playable build is made ready for an hour's playtest; (6) troops are recruited as in Crusader Kings III: levies from the land, and regiments of men-at-arms bought, paid and chosen by type (`FRAME-army.md`). |
| 2026-11-29 | **The four frames approved; the order of building.** The author: "1. Council, yes disloyalty could be fun. Whether for an internal or external faction. 2. Yes that's fine, but they should be presented with a list of historically plausible objectives for their realm. 3. Yes to your battle recommendations. 4. Yes to the open items. I want this to be an in-depth game like crusader Kings or knights of honour. 5. Go ahead with your order, once these are integrated in." Taken: (1) `FRAME-council.md` approved, four seats; a disloyal councillor can work against the realm, for a faction inside it or a foreign power. (2) `FRAME-objectives.md` approved: objectives add Legacy and do not win alone; every realm, and a house you found, chooses its three from a list of objectives plausible for that realm in 1100. (3) `FRAME-battle.md` approved: four plans in a circle; the ruler or the marshal leads, the ruler for a bonus and a risk of death. (4) `FRAME-trade.md` approved with its defaults (routes, goods, ventures, charters, in that order; merchant republics playable after); `FRAME-newhouse.md` A approved: a lord inside a kingdom, with its own rules. The aim: depth like Crusader Kings or Knights of Honor. (5) Order: measure and tune the matters and cards; then battle orders, the council, objectives, trade, a lord inside a kingdom; the art direction is framed alongside (`FRAME-art.md`). |
| 2026-11-29 | **Playtest 2 (Sicily, 1102).** The author: "When the war ended, I didn't get to choose anything. Make sure no decisions are made without the player choosing it. Battles could include more input. This summary was confusing. Including numbers like .4 for winning a war can be confusing. Family portraits and a creating a family screen would be good, not for the tutorial though. So a new game either chooses or creates a house. Maybe she there aren't too many words, icons can help as long as they are clear. Use a council of advisors to do actions and ad bonuses. Victory objectives for each realm is useful. So the next steps". Taken: (a) **no decision is made for the player**: the terms of a won peace, the answer to a holy war's call and a friend's call to arms become cards the player answers; standing orders stay only as the bots' defaults; mercenaries are a war order. (b) War and battle reports in plain words and icons; the score is shown as how far toward victory, not as a number to learn. (c) A new game chooses a house of 1100 or creates one (`FRAME-newhouse.md` B, now approved, with family portraits); the tutorial stays Sicily as it is. (d) Fewer words, clear icons. (e) A council of advisors, victory objectives for each realm and battle orders are framed for approval before they are built (`FRAME-council.md`, `FRAME-objectives.md`, `FRAME-battle.md`). |
| 2026-11-29 | **Other realms faded; the next step left to the recommender.** The author: "Any other realm that isn't your own should be coloured more subtly. Like a soft and faded shade. Now go ahead with your next step". Taken: on the realm map, every other realm is a faded, slightly greyed shade of its house colour; realms bound to another are paler still; your own realm and those bound to you keep their full colour. The next step is the winter's matters (DESIGN §4, approved), ahead of founding your own house (`FRAME-newhouse.md`, not yet approved). |
| 2026-11-29 | **House colours; the map drawn to the land actually held.** The author: "The colour of your house should be relative to the colour of the royal house colour. So Byzantium is the usual imperial purple, etc. And make sure all of the outlined provinces make sense. The Norwegian and Swedish provinces are ridiculous, huge states. It should be more realistic to the areas of control everywhere." Taken: (a) every realm is drawn in its ruling house's colour (`src/data/colours.js`): Byzantine purple, Capetian blue, the Empire's gold, Seljuk teal, Fatimid green, Árpád red; houses of one blood share a hue; a bound realm is a pale shade of its liege's colour; your realm is marked by a heavier border, not by a fixed red. (b) Thinly held provinces are drawn as the places held, not as a circle 420 to 700 km wide: land no one governed is drawn unclaimed and hatched. Measured on the drawn map: Norway 336k → 164k km², Sweden 298k → 124k, Suzdal 724k → under 100k, Basra 305k → under 100k, Barqa and Tripolitania 350k each → under 100k; unclaimed land 5.1M → 8.8M km². The rules are unchanged (they link provinces by distance, not by the drawing). |
| 2026-11-29 | **Playtest 1 (Sicily, to 1128).** The author: "Well there is still a lot to do. No military screen, no way to understand what is happening or to direct your war or your armies. Trade is hollow, building is near the only thing you can do. I tried being a patron of the hospital several time and it didn't work. I want most of your actions to happen on the map with pop ups that open when you tap the map. There is no dynasty page that shows you your family. Yes, having historical family's to play as is great, but I also what to be able to make my own house in a kingdom". Classified: (1) **a bug**: patronage chosen with building or walls was refused without a word when the gold ran out first; now every refused choice is reported with its reason, and the court shows a running budget. (2) **missing control**: wars now take orders (where to strike, how much to send, press or hold, make peace or leave), and the summer reports each battle and why it went as it did. (3) **missing explanation**: battles, peace, holy wars called anywhere, births and successions are reported; the Trade panel shows posts, shares and rivals. (4) **the map is the main screen**: tap a province for a card with what can be done there. (5) **a family page**: the family is named, with heir, kin, ties, rulers before, and what a succession now would cost. (6) **design, for approval**: deeper trade (`docs/FRAME-trade.md`) and founding your own house in a kingdom (`docs/FRAME-newhouse.md`). |
| 2026-11-29 | **DESIGN.md approved.** The author, on the four questions: "1. Yes 2. Yes 3. Default. Just make sure it isn't too simplistic. 4. Yes, but make sure the turns aren't just hitting a couple buttons then hitting next". Taken: Sicily is the tutorial start, with the first ten winters guided; the manuscript palette; the grip bar with numbers on tap, and a tap opening its full working (DESIGN §6); half-year turns. **Every winter brings matters to decide** (DESIGN §4): two or three petitions, offers, demands or threats drawn from the realm's state, each a real choice whose options are each best somewhere. Only routine settings carry forward. Decisions per turn are measured in Phase 2. |
| 2026-11-29 | **The kill gate stops at round 4; Stage 3 begins.** The author, asked to stop the numbers model and write the design proposal: "Go ahead". The faults left in KILLGATE R4.3 (holy wars too rare, the answer and patronage not paying, jihad seldom unifying, building and war not paying inside good play, Byzantium's merchant road) are carried into the engine's first phase as exit criteria. `docs/DESIGN.md` is the proposal. |
| 2026-11-29 | **Kill gate round 3 read; the holy war approved.** The author: "Is the 60/40 split good? Or should it be more based on the percentage of your Influence against all others, plus share of your trade goods, your relations with that ruler, your trade ability, etc? ... I just though having a little trade influence in a bunch of places could mean you are the second trade power there and get a cheap 40%, or if you are a couple influence points below the top, you could get equal or similar shares to others investing a lot less. 1. I like it! Make sure military orders are involved as well. Being a patron of one would be really handy to have a small force of them stationed in your realm. 2. Good for now 3. Sicily should be easy, but I think that is too easy. Unless we want it as the tutorial state." Taken: (a) **influence is proportional, not ranked**: a realm's influence in a province is its sources there times its trade network, its ruler's trade skill and its relations with the province's ruler; its share is its influence squared over the sum of all the squares, and anything under a tenth of the leader's counts nothing (the recommender's proposal, the author's to change). (b) `docs/FRAME-holywar.md` approved, with **military orders and their patrons**: a patron has a small force of the order stationed in its realm. (c) The targets stand for now. (d) Sicily stays the easiest house but is made harder; whether it is the tutorial start is decided at Stage 3. |
| 2026-11-28 | **Kill gate round 2 read.** The author: "1. I agree, but maybe she building tall is still useful, just not winning on its own. Wide and short is not viable either. 2. Yes, but not only the most. The highest gets 60%, the others share what's left 3. It should be hard, but Jerusalem is very hard. 4. Go ahead 5. I agree, crusades and jihadis need their own mechanic, because they are the major mechanic for this eras campaign. 6. If by careful you mean never aggressive, then yes it would shrink". Taken: (1) the win targets (about 30% win, 10% top three) now describe strategic play, and the bar is raised until it meets them. Building tall must still pay inside good play, though it never wins alone; wide expansion with no depth behind it must not be viable either. (2) Contested influence: in a province swayed by several realms, the one with the most influence there gets 60% of its weight and the others share the other 40%. (3) Rum stays hard; Jerusalem is the hardest house. (4) Round 3 runs on these before the design proposal. (5) Crusade and jihad are the era's major mechanic and get their own frame (`docs/FRAME-holywar.md`), approved before it is built. (6) A careful player shrinking is accepted. Note: the careful bot does go to war, but only at 1.6 times the enemy's strength with room to spare; it is timid rather than peaceful. |
| 2026-11-28 | **Kill gate round 1 read; the faults decided.** The author: "1. Go with your recommendations 2. Good for now, but careful and aggressive both should lose more than strategic play in most playstyles. Sitting deduce the whole game is not a winning strategy unless you are going heavy into trade and diplomacy or something. 3. Fact check before". Taken: (A) rivals league against a realm that grows fast, and vassals can plot together; aim for no strategy best on more than half the seeds of any house. (B) A bound realm counts 1/3 in Legacy, not 1/2, and an unhappy vassal can refuse a call to war. (C) Each house's difficulty is shown at the start; Byzantium comes under about 70% for careful play. (D) Left as it is for now. (E) Crusades get their own frame later; no tuning pass. Targets: 30% / 10% stand for now. New rule: strategic play (expanding and consolidating as the realm allows) beats both timid play and aggressive play on most houses; sitting still loses unless the realm goes heavily into trade and diplomacy ("sitting deduce" read as "sitting idle"). The 1100 map is fact-checked before the design proposal (`docs/HISTORY.md`). |
| 2026-11-28 | **The spec approved; the kill gate started.** The author: "Repo is made as middle Sea. Let's get going!" Taken as approval of the Stage 1 spec as written and the go-ahead for Stage 2. The model is `prototypes/killgate/`; what it found is `docs/KILLGATE.md`. |
| 2026-11-28 | **The recommendations taken.** The author: "Go with your recommendations." Taken on that word, and his to change: (1) the player is a dynasty ruling a state; (2) the first era starts c. 1100; (3) a battle is three or four orders on one resolver, with no tactical grid; (4) phone first, like the rest of the stable; (5) the scarce resource is the ruler's authority, tested at succession; (6) eras are separate campaigns on one map and engine; (7) a turn is half a year, winter for the court and summer for the campaign. The win targets (30% / 10%) are the recommender's proposal and have not been confirmed. |
| 2026-11-28 | **The pitch.** The author: "A 4x like game. A mix between crusader Kings, civilization, total war... heavily strategic, dramatic, management-based, and focusing on several periods that can range anywhere from 1000 BCE to 1600 CE. It would have military, tech, trade, diplomacy, city and nation development, and the lovely pass time of map painting... The map I am thinking is between Europe and the middle East." |
