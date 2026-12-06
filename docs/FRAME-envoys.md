# Frame: the family, the laws of succession, and deals between houses

The author, 2026-12-05, after his first century: "what we should add is more to do with family, a
more deliberate diplomacy page (like total war). I didn't do much with diplomacy, so it needs to
be more." Then: "Another thing we could do is have realms break up more often. Actually that
could go hand in hand with adding the law changes, like succession and inheritance, etc. that
links well with increasing the family aspect of the game". Decided already (SPEC 2026-12-05):
"Full: deals and a family"; succession laws as "Customs, changeable"; a younger son's share
"Bound to the eldest"; built "With the family work".

## The problem with what exists

- **The family is a picture.** The Family page shows the ruler, the spouse, the children and the
  heir, and nothing on it can be done. The heir is always the eldest son, else the eldest
  daughter (`heirOf`). Children have a name, an age and a face, and no abilities. Kin are a
  number. Marriages tie the ruler's house to another; children are never married.
- **Diplomacy is two buttons.** A house can be offered an alliance or a pact of peace, and
  answers by its attitude with a roll of the dice (`pacts.js`). Nothing can be bought, traded,
  promised or asked for. The author did not use it in a whole century.
- **No realm ever divides at a death.** Realms only shrink by war, revolt or integration, and
  the giants that grow are never split by their own sons. In 1100 that was the common fate of
  great realms: the Seljuk sultanate after 1092, the Rus princes after Lyubech (1097), Castile and
  León in 1157, Poland in 1138, Rum in the 1180s (section 4).

## The design rule

**A house is people, and its law decides who gets what when the ruler dies.** Every child is
someone to place: heir, a lord with land, a general, a churchman, or a bride for an alliance.
Every placing has a cost now and a consequence at the succession. Every deal between houses is
read before it is sent, so the player knows why it would be taken or refused.

## 1. The laws of succession

Four customs. Every realm starts with its custom of 1100 (section 4). The heir rule decides who
takes the crown; the share rule decides what the others get.

| Law | The heir | The others | What it is good for | What it costs |
|---|---|---|---|---|
| **Partition** | The eldest grown son | Up to two younger grown sons each take a share: one or two provinces on the realm's edge, as a realm of the house **bound to the eldest** (the author's choice). The eldest keeps the capital and at least half | The succession's shock is smaller (less to hold); the shares fight beside the eldest; no son is left with nothing | Land leaves the realm at every death: a share counts a third in Legacy, as bound land does, and breaks away when its loyalty falls |
| **Seniority** | The eldest grown man of the house: a brother before a son | Nothing | No child on the throne and no regency: the heir is always grown | The ruler's sons are passed over while uncles live; a grown son passed over may rise with a province |
| **Designation** | Any son the ruler names (on the Family page); the eldest if none is named | Nothing | Pick the ablest son, not the eldest | An elder son passed over may rise; naming costs authority |
| **The eldest son** | The eldest son, then the eldest daughter (today's rule) | Nothing | The realm stays whole | The succession's shock is the largest; younger grown sons with no post grow restless and may rise |

**Restless sons and passed-over sons.** A grown son who is neither heir nor placed (section 2)
loses contentment each year; under the eldest son's law, faster. At the succession a son under
contentment 30 may rise: he takes a province as a revolt does, and the crown card shows him by
name. Placing him (land, an army, the church, a marriage abroad) is how a ruler pays for peace.

**Changing the law.** On the Court's treasury page, once a reign: the change takes four years
(eight turns), costs authority at the start, and while it runs every province's loyalty aims
lower (the lords who lose by it), bound realms' too. If the ruler dies before it is done, it dies
with him. Rivals change their law by the same rule, when their grip allows (policy: a realm of
eight provinces or more under partition moves to the eldest son's law when its margin can bear
the cost).

## 2. The family: what can be done

On the Family page, each grown child has a line of choices; each child under age a tutor.

| Act | Who | What it does |
|---|---|---|
| **Marry a child** | A child of 6 or more (betrothed under age, wed at 14) | Ties your house to another as the ruler's marriage does now (attitude, the ally's call, a claim if their line fails), without spending the ruler's own marriage. A daughter goes to their court; a son's bride comes to yours. Counts against the limit of tied houses |
| **A tutor** | A child under age | Choose martial, stewardship or diplomacy: the child's ability in it grows each year until grown. Costs gold a year. Children now have the three abilities, rolled at birth and shown from age 6 |
| **Give land** | A grown son | He holds a province for you. Its loyalty rises and its cost on your grip falls while he is content. Under partition the province is the first of his share; under the other laws it is a lordship, and if he rises it goes with him |
| **Give an army** | A grown son | He leads your second army: his martial counts as the general's. He may fall in battle |
| **Give to the church** | A son or daughter | Leaves the succession for good; authority and the clergy's favour now; never restless again |
| **Name the heir** | Designation only | The chosen son is heir; each elder son passed over loses contentment. Costs authority |

The ruler's own marriage stays as it is (a match sought by tapping a realm, or the council's).

## 3. Deals between houses

A deal is built from both sides, on the house's sheet (the Houses tab), and **read before it is
sent**: the sheet says "they would accept" or "they want about 40 gold more", with the reasons
(what they think of you, what each item is worth to them). No dice: what the sheet says happens.

| Item | Either side may put in |
|---|---|
| Gold now | Up to the treasury |
| Tribute | Gold a year, for five or ten years |
| A province | One that borders the other |
| A child's marriage | A child of the giver's house, to a child or ruler of the other |
| A pact | Peace for ten years, or an alliance |
| A trade charter | Their merchants in your posts, or yours in theirs |
| Join a war | Against a named house, within a year |
| Become bound | The giver bends the knee (only the weaker side) |

Each item has a value to the side that receives it, in gold, worked from the rules the game
already has (a province's wealth and what it costs on the grip, a pact by the attitude table, a
marriage by the tie's worth). A house takes a deal when what it gets, less what it gives, plus
what it thinks of you, is at least nothing. **Rivals make deals by the same reckoning**, with
each other and with the player (a card: accept, decline or answer with your own). Today's two
buttons become two ready-made deals on the same sheet.

## 4. The customs of 1100 (checked 2026-12-05, tertiary sources; `docs/HISTORY.md` §8)

| Realm | Custom in the model | What the sources say | Status |
|---|---|---|---|
| The Rus principalities | Partition | The ladder (rota) passed Kiev between brothers; Lyubech (1097) made each principality the hereditary land of one branch. Whether a "system" existed is debated | disputed |
| Poland | Partition | Bolesław III's testament (1138): Kraków and the seniorate to the eldest, provinces to the others; fragmentation to 1320. Its date and its being written down are debated | checked in outline |
| The Seljuks, Rum, the Danishmends, the Turkic emirates | Partition | Turkish custom divided the realm among male heirs as the ruler's patrimony; the sultanate split after Malik-Shah (1092); Rum was divided among Kilij Arslan II's sons (1185-88) | checked; counts and dates vary |
| Norway | Partition | All of a king's sons had an equal right; Magnus Barefoot's three sons shared the realm from 1103; civil wars from 1134. Joint kingship, modelled as partition (the author, 2026-12-05) | checked |
| Castile | Partition | Alfonso VII's will (1157) split Castile and León between his sons | checked |
| Hungary | Seniority | Seniority traceable to the 10th century; Stephen I tried primogeniture; in 1095 Coloman took the crown and Álmos the dukedom "with full rights" (a third of the realm: from memory), taken back in 1107 or 1108 | disputed |
| Byzantium | Designation | Alexios I crowned John co-emperor in 1092; the accession of 1118 was still contested | checked |
| The Fatimids | Designation | The imam names his heir (nass); in 1094 the vizier raised al-Musta'li over Nizar, the elder, and the Ismailis split | checked |
| The Almoravids; other Muslim realms | Designation | Ali ibn Yusuf recognised heir in 1102, not the eldest; the Zirids and the caliph by judgement | checked in outline |
| France | The eldest son | The Capetians crowned the heir in the father's lifetime until 1180; the eldest's right was accepted by Louis VI's time | checked |
| Sicily, the Norman houses | The eldest son | Roger I (d. 1101), then his eldest Simon under a regency, then Roger II (1105) | checked |
| Jerusalem | Designation | The barons chose Baldwin II (1118); election or influence is disputed | checked in outline |
| The Empire | Designation | Henry IV had Conrad crowned (1087), then the princes elected Henry V in his place (1098) | checked; an election is modelled as designation |
| Bohemia | Seniority | Bretislav I's rule (1054): the eldest Přemyslid rules | checked |
| The rest of the Latin west | The eldest son | Judgement | judgement |
| Pagan peoples, the steppe | Partition | Judgement | judgement |

Every line that shapes a number is checked or marked judgement (2026-12-05).

## Options

| Option | What it is | Recommendation |
|---|---|---|
| A. All three at once | Laws, family and deals in one build and one gate | No: three systems measured together cannot be told apart |
| **B. Laws and heirs first, then the family's acts, then deals** | Three builds, each measured against the one before | **Recommended.** Laws act on the giants at once; the family's acts give the player the answers to the laws; deals come last because they price everything else |
| C. Deals first | The page the author asked for by name | Deals price marriages and land that do not yet exist to trade |

## Worked example

Castile, 1131. Alfonso, 54, under partition, has three grown sons: Sancho 30 (martial 6), Fernando
27 (diplomacy 7), García 19. The Family page says: "If you died now: Sancho takes Castile and
Toledo; Fernando takes León and Galicia, bound to him; García takes Asturias, bound to him.
Castile keeps 5 of 8 provinces." The player starts the change to the eldest son's law (eight
turns, authority −12, loyalty aims −6 meanwhile), gives García to the church (+3 authority), and
gives Fernando León as a lordship to keep him content. Two years later Alfonso dies with the
change done: Sancho takes all eight; Fernando, content at 55, does not rise. Had Alfonso died a
year earlier, the change would have died with him and the realm would have split three ways.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| Realms break up | `tools/giants.mjs` (made an instrument): realms of 1100 alive in 1150, realms of 8 or more | realms of 8 or more in 1150 fewer than the 6.7 of round 19; the author's three quarters of 1100 realms alive (counting a share as alive) |
| Each law is a choice | the gate: good play forced to keep its custom, against changing it | changing is best on some houses and not on most |
| Placing children pays | the gate, each act taken away | each changes the end state; none is best always |
| A deal is honest | a test: every deal the sheet says they would accept is accepted | always |
| One rule | `test/verbs.test.js`, `sim/check.js` | byte-identical; every part changes the end state |
| Wins stay in the band | the gate and the fit | strategic 25 to 35% on every house |

## Decisions for the author

1. **Order**: B (laws, then the family's acts, then deals)?
2. **Partition's size**: at most two younger shares of one or two provinces each, the eldest
   keeping the capital and at least half? (More shares breaks realms faster and hurts the player
   more.)
3. **The player's own custom**: Castile and Rum start under partition and Hungary under seniority,
   as the sources say. That makes them harder until the law is changed. Keep it?
4. **Deals without dice**: a deal the sheet says they would accept is always accepted?

## Step 1 as built (2026-12-05): the laws

- **Where.** `src/engine/laws.js` holds the four laws: who inherits (`heirOf`), partition's shares
  (`sharesOf`), the sons who may rise (`risersOf`), the senior kinsman, the sons' fretting, a
  change of law (`beginLaw`), naming an heir (`nameHeir`) and what a death does (`divide`, called
  from `succeed`). The numbers are `D.law` in `src/data/tuning.js`; the customs of 1100 are
  `CUSTOMS` and `customOf` in `src/data/era1100.js`. One rule for the player and every rival: the
  player's change and naming are plan fields (`law`, `name`) carried out in `court()` with every
  realm's.
- **The senior kinsman.** Under seniority a realm with kin has a named eldest man of the house
  (`r.senior`): made when there is kin, aged and mortal like anyone, and the heir before any son.
  He inherits as a grown heir (authority as a grown son's), not as a kinsman taking a fallen line.
- **Children's abilities.** Every child has martial, stewardship and diplomacy, rolled at birth
  from its own stream (2 to 8, as a ruler's); an heir keeps them on the throne (before, the new
  ruler's were rolled at the crowning). The crown's warning now reads the heir's own diplomacy.
- **Two gaps filled, both tuned, not sourced.**
  1. *Every reign began childless.* A married grown heir now comes to the throne with 0 to 3
     children of their age, as the rulers of 1100 do at the start.
  2. *Births were too few for the frame.* `D.birth` 0.25 a year → 0.4. Measured at a ruler's
     death (passive play, 4 runs, about 1,200 deaths each): children 1.59 → 2.38, grown sons
     0.33 → 0.47, two or more grown sons 7% → 13%. At 0.25 a younger son was grown at 50 of 547
     partition successions (9%), and the family's acts (step 2) would have had few children to
     place. The historical rate (a child every two years or so for a noble wife) is from memory
     and unchecked.
- **The rivals' change.** As approved: a realm of 8 provinces or more under partition moves to the
  eldest son's law when its margin is 10 above the cost. A rival under designation names its
  ablest grown son when his abilities sum 3 above the heir's.
- **The screens.** The Family page shows the law, what it is good for and costs, the senior
  kinsman, what a death now would do (the shares by name and place, the sons who might rise and
  how likely), a change under way, the buttons to change it (once a reign) and, under
  designation, "Name him heir" on each son. Children show their abilities from age 6 and a grown
  son his contentment. The crown and reign cards say what the law did at the death.
- **Save v9.** `MIGRATIONS[8]` gives every realm its custom and every living child abilities;
  `test/fixtures/v9-save.json`.

### What the laws do to the world (`tools/_laws.mjs`, passive player, 4 houses, 10 seeds each)

| | Realms of 8+ in 1150 | Houses of 1100 alive in 1150 | Shares made by 1150 | Sons risen by 1150 | Laws changed by 1150 |
|---|---|---|---|---|---|
| No laws (round 19's code), 34 runs | 6.5 ±0.3 | 56.4 ±0.9% | 0 | 0 | 0 |
| Laws, births 0.25, 31 runs | 6.4 ±0.3 | 56.6 ±1.0% | 1.5 ±0.3 | 0.7 ±0.2 | 0.7 ±0.1 |
| Laws, births 0.4, 31 runs | 6.6 ±0.3 | 56.2 ±0.9% | 2.4 ±0.3 | 1.8 ±0.2 | 0.8 ±0.2 |
| Laws, births 0.4, rivals never change, 31 runs | 6.5 ±0.3 | 56.9 ±0.9% | 2.6 ±0.3 | 1.8 ±0.2 | 0 |
| Laws, births 0.4, Norway under partition (as built), 31 runs | 6.7 ±0.3 | 56.4 ±0.9% | 2.6 ±0.3 | 1.7 ±0.2 | 1.1 ±0.2 |

**The giants are not broken by the laws, and that is the history.** The realms of 8 or more in
1150 (24 runs, `tools/_big.mjs`) are Norway (11 runs), Byzantium (11), the Almoravids (10), the
Seljuks (8 under partition, 3 after changing), the Empire (7), the Fatimids (7) and France (5):
designation and the eldest son's law, as in 1150 itself, when Byzantium, the Fatimids, the
Almoravids and the Empire still held together. About 15 of 100 giant appearances were under
partition. The laws split the realms that split historically (the Seljuks, the Rus, Castile,
Poland) and leave the rest. The measure's pass line (fewer than round 19's 6.7) is not met; it
was the wrong expectation for this lever. Norway as a giant in 11 of 24 runs was the one history
does not support; checked (all a king's sons had an equal right; joint kings from 1103; civil
wars from 1134), the author moved it to partition: "Yes, Norway should be partition." Measured after (24 runs): Norway is still a giant in 1150 in 10 runs, 4 under partition and 6
after changing to the eldest son's law, by the rivals' approved rule (8 provinces or more under
partition, margin 10 above the cost). The rule lets every partition realm that grows great leave
partition; whether a rival should hold its custom longer is open for the author.

## Step 2 as built (2026-12-05): the family's acts

`src/engine/family.js`. Each act is a plan field (`family`, a list of `{i, act, to}`) carried out
in `court()`; rivals choose theirs by policy (`policy.js`, `family: 'judge'`). One act a child a
half-year. Numbers in `D.family` (tuned, not sourced).

| Act | As built |
|---|---|
| Marry a child | From age 6 (`betroth`). The ruler's own match chance (base, the council's, courting, a feast) on its own stream, so a refusal does not move other draws. Ties both houses for `D.tieTurns`, counts against `D.maxTies`, same faith family only, and authority if the house is the greater. A daughter wed leaves the succession; a son's bride comes to court and he stops fretting. A refused match spends the year's marriage (`r.wed`), as the ruler's does |
| Tutor | Under age. +0.3 a year to one ability (capped at 10), 4 gold a year, skipped in a year the treasury cannot pay, dropped at 16 |
| Land | A grown son, an open province not the capital. While his contentment is 30 or more: loyalty aims 10 higher and the province weighs half on the grip. Under partition it is the first province of his share; if he rises, he takes it. Lost if the province is |
| Army | A grown son leads the second army: his martial is its general's. He may fall in any battle it fights, at the ruler's own odds (own stream) |
| Church | A son or daughter, for good: +4 authority, out of the succession, never frets |
| Name the heir | Step 1 (designation only) |

**A place slows the fret; it does not stop it.** First built so that any placed son mended
6 a year: sons rose in 0.06 ±0.04 realms by 1150 against 1.53 ±0.25 with the acts off (40 runs
each, about 32 reaching 1150), and the laws lost their weight. Now a son with land or the army
frets at half the law's rate (`placedFret` 0.5); one wed abroad mends; one in the church is gone.

### What the acts do to the world (`tools/_famacts.mjs`, passive player, byz/castile/rum/hungary, 10 seeds each, to 1150)

| | Runs reaching 1150 | Realms of 8+ | Realms | Sons risen | Shares | Grown sons placed |
|---|---|---|---|---|---|---|
| Acts off (`noFamily`) | 30 | 6.3 ±0.3 | 70.5 ±1.2 | 1.5 ±0.3 | 2.6 ±0.3 | 0% |
| Acts on, a place stops the fret | 34 | 6.8 ±0.3 | 69.4 ±1.5 | 0.06 ±0.04 | 2.8 ±0.3 | 23 ±2% |
| Acts on, as built (half the fret) | 33 | 6.5 ±0.2 | 71.2 ±1.6 | 0.8 ±0.2 | 2.8 ±0.3 | 23 ±2% |

Rivals place about a quarter of their grown sons. The acts halve the sons who rise and leave the
giants and the number of realms within the error.

**A fault in step 1 found here.** Under seniority the senior kinsman's death took one from the
house's kin; Hungary (seed 23768) lost its one kinsman in the first half-year and its line ended
at turn 32. The kin are a pool, as under every other law: the next eldest is senior at the next
half-year.

**The screen.** On the Family page each child has "Place this child"; it opens the acts the
engine allows (each refused one says why), with their costs and chances from `view()`. The plan
list on Court shows each act with a cross to take it back. Lists are cut to the four greatest
houses within six provinces' march and the four least loyal provinces.

## After step 2 (2026-12-05): the old customs hold

The author, on Norway leaving partition whenever it grew great: "it should stay longer. But not
be stuck", with the crown's power deciding it, as in CK3. Partition and seniority are the old
customs. Leaving one for the eldest son's law or designation needs the crown's hold
(`laws.js holdOf`, numbers in `D.law`):

- **The learning to write it down**: Roman and canon law or the madrasa (Research).
- **A firm crown**: authority 25 above its load.
- **A settled reign**: 15 years on the throne (a ruler of 1100 counts from 1100).

Going to an old custom needs none. The Family page shows the three as a checklist with the
realm's numbers; the refused button says which is missing.

| `tools/_hold2.mjs`, 4 houses × 10 seeds, 33 runs reaching 1150 | Old-custom realms that grew to 8+ | Kept it to 1150 | Median years from growing to leaving | Realms of 8+ in 1150 |
|---|---|---|---|---|
| No hold (step 2) | 103 | 65% | 15.5 | 6.5 ±0.2 |
| Hold 10 above the load, 10 years | 105 | 77% | 18.5 | 6.7 ±0.2 |
| Hold 25 above the load, 15 years (as built) | 100 | 85% | 22.5 | 6.4 ±0.2 |

## Step 3 as built (2026-12-05): deals without dice

`src/engine/deals.js`. A deal is a plan field (`deal`: the house and a list of items) and is
read before it is sent: the house sheet (Houses → Envoys → a house) shows each item's worth to
them, what they think of you and what any pact asks, and says "they would accept" or "they want
about N gold more". It is weighed on the half-year as the planner saw it (`turn.js court`), so
the sheet's word holds. Deals are carried out before any house spends (until 2026-12-06 each in
its house's turn, and the author's first deal spoiled when Valencia had spent its gold first); an
item still gone (the province lost to a card) spoils the whole deal and says why. One rule for every house.

| Item | As built (numbers in `D.deal`, tuned, not sourced) |
|---|---|
| Gold | 25, 50, 100 or 200, up to the giver's treasury. Worth its face |
| Tribute | 10 or 20 gold a year for 5 or 10 years, paid each summer after the dues come in, so the winter is planned with it gone. Worth four fifths of the whole to the taker. A year unpaid ends it and costs the payer 6 authority (until 2026-12-06 it also marked the payer a pact-breaker for twenty years: the author lost every house's regard over 10 gold) |
| A province | The giver's, bordering the taker, not the capital, not occupied. Worth ten years of its dues (2 gold a level a year) to the taker; to the giver half again and 20 more |
| A child's marriage | As the family's match (step 2), without dice. Worth 30 to each side as a tie; a daughter sent away costs her house 10 |
| A pact | Alliance or pact of peace. Asks what the pact asked before (alliance 40, pact of peace 10, or nothing when the house asking is the stronger), at 2 gold a point |
| Bending the knee | Only a house of 3 provinces or fewer, to one of two and a half times its strength (the vassal offer's limits). Costs the giver 60 a province, worth 30 a province to the taker. The player's house bends to no one by a deal |

**Pacts lose their dice.** A pact alone is the simplest deal: taken when what they think of you
is at least what it asks. Before, it was a draw at 50% on that line. Rivals asking rivals answer
by the same reckoning.

**Rivals deal.** A rival that seeks a pact of peace with a stronger neighbour and falls short
puts in gold to make it up, rounded up to 5, if that is no more than half its treasury. A rival's
offer to the player is a card (accept or decline) that shows each item's worth to the player.

**Honest by test.** `test/deals.test.js` drafts random deals on four houses over twelve
half-years each, asks the sheet, plays the half-year, and holds that every deal it said they
would take was made and every one it said they would refuse was not.

| `tools/_dealacts.mjs`, passive player, byz/castile/rum/hungary × 10 seeds, to 1150 | Runs | Pacts in force | Realms of 8+ | Realms |
|---|---|---|---|---|
| Pacts by dice (step 2) | 33 | 63 ±2 | 6.5 ±0.2 | 71.2 ±1.6 |
| No dice, no deals (`noDeals`) | 34 | 46 ±1 | 6.2 ±0.3 | 72.7 ±1.4 |
| No dice, deals (as built) | 30 | 72 ±2 | 6.4 ±0.3 | 73.0 ±1.2 |

Without dice a house below the line never takes the pact, so pacts fell by a quarter; rivals
paying the shortfall in gold more than restored them. The map's shape does not move.

**Held back, and said so:** two items of §3 wait: a trade charter and joining a war. Neither
is needed for the prototype. Both are listed here so their absence is not mistaken for a design.

## Status

Approved 2026-12-05: all four decisions as recommended (order B; two shares of one or two
provinces; houses start with their custom; deals without dice). Step 1, the laws, built
2026-12-05 (above); step 2, the family's acts, built 2026-12-05 (above); step 3, deals without dice, built 2026-12-05 (above).
