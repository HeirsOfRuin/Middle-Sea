# Frame: story in the campaign (draft, not approved)

The author, 2026-12-10: "Go ahead, all start adding the framework of what "story" in the
campaign looks like".

DESIGN §10 puts it in Phase 4, the vertical slice: "One house at full depth: its events (a deck
that never repeats, Divine Mismanagement's), its era goals, the tutorial as predicates". Exit:
"The author wants to play the next ruler." This frame says what those events are, how they sit
on the engine that exists, and how they are measured. Nothing here is built.

## 1. What exists now

| Piece | What it is | What it is not |
|---|---|---|
| Matters at court | 27 kinds (debt, unrest, a claimant, a sect, a feud, a relic...), 2 a half-year, 114 authored opening lines, none shown twice in a run (`src/data/matters.text.js`, `s.spent.matters`) | Every house draws from the same 27. A line is one sentence of colour on a mechanical choice |
| Chains | Four answers set up a later matter: tolerate → sect, shelter → claimant, take the loan → creditors, deny → pretender (`r.chains`) | One step deep. No chain is about a person the player has met before |
| Cards | Succession, revolt, crown, holy war, ally's call, demand, summons, peace terms | Systemic, the same for every house |
| Objectives | Each house picks three of about seven aims of 1100, each with an "In history:" line | Scored only at the end; nothing in play marks progress toward one or reacts to it |
| The chronicle | Each reign, dated, with its map at the ruler's death and its main events | A list. It does not say what kind of reign it was |
| Names | Your family is named; a rival's ruler is "ruler of Aragon, 27" | No rival is a person you can come to hate |

So the game has **plot** (wars, deaths, partitions happen and change things) but no **story**:
nothing tells you this is Sicily's century rather than Hungary's, no one recurs, and a reign does
not end with a sense of what it was or what it leaves the next ruler.

## 2. The design rule

**Every story beat is a decision in the game's own terms, with three roads that each move a
number the gate measures; the words come from the state, never the state from the words.** A
beat that only colours is cut. The same rule for the player and the rivals: a rival Sicily meets
its moments too, answered by its temper.

## 3. What a story is made of: four layers

| Layer | What the player sees | Built on | New work |
|---|---|---|---|
| **1. Moments of the house** | 6 to 10 a century for the slice house: the hinge points of its history, each a card with three roads, the history's road one of them | The card system; predicates on the state | The moments, written and checked; a predicate per moment |
| **2. Threads** | A person or place that comes back 2 to 4 times: the claimant you sheltered returns with an army; the bishop you endowed asks for his reward | The chains (`r.chains`), deepened and given a person | Chains that carry a named person and end in one of three ways |
| **3. The reign as a chapter** | Each reign ends with a title earned from what it did ("the Builder", "the Unlucky") and a short page in the chronicle | The chronicle | Epithets worked out from the reign's record; three lines of prose from the state |
| **4. The inheritance** | The new ruler's first card: what is left unfinished (a feud, a debt, a promise, a thread) and one road to pick up first | The crown card | One card, drawn from the open threads |

Layer 4 is aimed straight at the exit: a reign that hands its heir an unfinished thread is the
reason to want to play the next ruler.

## 4. Options

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| A. The chronicle only | Story is what happened, retold well: epithets, chapter pages, nothing authored | Small: layer 3 | Not enough. The author's three centuries were plot without a house's voice |
| **B. Moments, threads, chapters, the inheritance** | All four layers for one house (the slice), then every house in Phase 5 | A house's moments are about 8 cards, each checked in `HISTORY.md` and measured; threads are engine work in `matters.js` | **Recommended.** Every piece is a decision measured like the matters |
| C. Written chapters (the narrative kit's scenes) | A reign plays as scenes in prose between turns, as Traveler does | Large; breaks "screens compute nothing" and the one rule for rivals; the kit is built for scene games | No. It makes a second game beside the strategy game |

## 5. The rules for a moment

- **A window and a predicate, not a date.** A moment fires when the state allows it (the realm
  exists, the place is held or bordered, the rival still stands), inside a window of years. If
  the history has gone elsewhere, the moment does not fire, or fires in the shape the state
  allows. It never forces the history back.
- **Three roads, none the right one.** One is what happened. None is a refusal or flavour. Each
  is best on some seeds (measured, section 7). The history's road is not marked until answered.
- **"In history:" after the answer**, one line behind a tap, from `HISTORY.md` marked checked.
  An unchecked fact is not shown as fact.
- **Real people only as they were in 1100.** A moment speaks of houses and offices ("the duke of
  Apulia"), and names a person only if the state holds them (Roger II named if he reigns).
- **Once a run**, from the deck: a moment's id is spent when it fires.
- **Under 70 words before a tap**: the question and three roads. The rest is behind the tap.
- **Rivals meet their moments** and answer by their temper (`policy.js`), so the gate measures
  the same game the player plays, and the chronicle can say what Sicily did when it is a rival.

## 6. Worked example: Sicily, "Apulia without an heir"

From memory, **unchecked** (`HISTORY.md` line 133 has Apulia 1127 and the crown 1130 as
unchecked): Duke William of Apulia died childless in 1127; Roger II claimed the duchy, the pope
opposed him, and Roger was invested duke in 1128. The numbers below are proposals, not measured.

- **Window** 1115 to 1140. **Predicate:** Apulia is a realm, not yours or bound to you; its
  ruler dies (the engine's own death roll); its heir is a child or there is none; Sicily
  borders it or holds Calabria.
- **Card:** "The duke of Apulia is dead, and his barons are choosing. Your claim is the nearest
  blood." Three roads:
  1. **Sail to Salerno and take it.** A war on Apulia with the claim (no rest penalty between
     wars), but the papacy's regard falls and a holy-war call from Rome skips you for 20 years.
  2. **Buy the barons.** 150 gold now; a chain matter in 2 to 4 years: Apulia bound as a vassal on
     a roll your influence decides, or the gold is lost and a baron sets up as a claimant.
  3. **Recognise the new duke.** A pact with Apulia and a marriage offered; trade from Apulia's
     ports; the objective "Unite the Hauteville lands" cannot be met by arms for 10 years.
- **In history:** "Roger II sailed to Salerno in 1127 and was invested as duke of Apulia in
  1128, over the pope's objection." (Shown only once checked.)
- **Thread it opens:** road 2's claimant baron (layer 2), with a name from the culture's list,
  who comes back.
- **What the chronicle says** of that reign if Apulia was bound: the epithet is earned from the
  land gained, and the chapter's first line names the year Apulia came under Palermo.

## 7. What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| Each moment fires often enough to matter | Firing rate over 200 seeds of the slice house | Every moment in at least 25% of strategic runs; none in 100% unless its window is certain |
| No road is the answer | Each road forced in turn, as `sim/matters.js` forces the matters' answers (KILLGATE R5, in the archive) | Each road best on at least 15% of seeds; none best on more than 70% |
| Moments do not move the house off target | The gate's house table, the slice house with and without moments | Strategic win within the 30% target band; the author's rule holds |
| Nothing repeats | A run of 200 seeds, every spent id | Zero repeats (as the matters' deck) |
| The inheritance has something to hand on | Reigns that end with an open thread | At least 60% of successions |
| The words stay short | The smoke's word count on the moment card | Under 70 before a tap |
| The exit | The author plays the slice house | "The author wants to play the next ruler" |

## 8. Questions for the author (the default if unanswered)

1. **Which house is the slice?** Default: **Sicily**. It is the tutorial start (Phase 4 builds
   the tutorial too), its century has clear hinge points (Apulia, the crown, Africa, the raid on
   Greece) and its starting family is already checked (`HISTORY.md` lines 30 to 32).
   Alternatives: León and Castile (the author has played it), Byzantium (the richest history).
2. **Is the history's road shown after the answer?** Default: yes, one "In history:" line behind
   a tap, as the objectives do.
3. **Do rivals' rulers get names?** Default: **yes**, generated from the culture lists that
   already exist. A thread needs a person; "ruler of Aragon, 27" cannot be an enemy you remember.
   Cost: a save version (10), its migration and fixture.
4. **How many moments a century?** Default: 6 to 10 for the slice house, then the same for each
   house in Phase 5.
5. **Do the matters' 27 kinds stay shared?** Default: yes; a house's own voice comes from its
   moments and threads, not from rewriting the shared matters.

## 9. Order of work if approved

1. Names for rival rulers (save 10), and threads carrying a person: engine, measured with
   gate:check, the golden set re-hashed on purpose.
2. The reign as a chapter and the inheritance card: presentation and one card, measured on the
   share of successions with something to hand on.
3. Sicily's moments: the list put to the author first, each checked in `HISTORY.md`, then
   written, then measured as above.
4. The tutorial as predicates on the same machinery (a moment that teaches is a moment).

## Status

Draft, 2026-12-10. Waiting on the author's answers to section 8.

**Taken with its defaults, 2026-12-18** (the author: "No keep going! Follow the phase plans";
SPEC). Step 1, first part, built: rivals' rulers have names (`world.js nameRival`). A ruler of the
era's start is named only where the family is checked; every ruler crowned in play, by an heir,
a kinsman or a new realm's founding, is named from the culture's list on a stream of its own. No
end state moves (the golden set with the names taken out: 12 of 12 as recorded); the save stays
at version 9.

**Built, 2026-12-18, step 1's second part and step 2's first.** Threads carry a person: the
heresy's preacher, the exile who asks for a roof and the man who claims the ruler's blood are named
(`world.js personName`, the culture of their house), and the chain they start brings the same
person back with the year it began ("Tancred, at your court since 1112"; "Ademar, whose blood
you denied in 1131"). The reign as a chapter: each ended reign earns an epithet from its record,
the first that fits (the Prisoner, the Captive, the Conqueror at +3 provinces, the Unlucky at −2,
the Bold if he fell, the Brief under 3 years, the Builder at 6 levels, the Victorious, the
Peaceful, the Old, the Steadfast; `views.js EPITHETS`), and the chronicle gives each reign one
line of what it did. Over 40 strategic runs 107 of 130 ended reigns earn one, spread over ten.
Neither moves an end state (the golden set with the persons taken out: 12 of 12 as recorded).

**Built, 2026-12-18: Sicily's moments (§10 A)**, on the author's "Yes, yes". Nine matters at
court (`moments.js`), first in the tray, once a run, inside their windows; rivals' Sicily meets
them too. The card names the moment and its three roads; what happened is behind "In history"
(`ui/text.js PAST`, only what `HISTORY.md` marks checked). Three predicates were widened for a
Sicily that seldom conquers (SPEC 2026-12-18). Measured (KILLGATE R31): gate:best pooled 16.3
±0.9%, −0.4 ±0.7 ~ (1,600 runs); six of nine moments pass both bars of section 7; the pope's,
Rome's terms and the daughter's do not yet.

**Built, 2026-12-22: a thread's third beat (§10 B)**: the exile set on his throne, kept at court
or sent away; the son bought off granted a fief, a council seat, or refused; the sect's bishop
recognised, suppressed or let be. Measured (KILLGATE R35): gate:best 16.9 ±0.9%, +0.1 ±0.7 ~;
the son's and the bishop's beats come in 9% of runs each, every road best somewhere; the exile's
return almost never (a fix proposed). Two moments widened; all nine now pass, the pope's as a
chained moment (32% of runs that take the other pope's crown).

**Built, 2026-12-22: the inheritance card (§10 C).** At each succession the new ruler is shown
what the old reign left open and one road for each of up to three (pay the bankers, rally the
army, send for the one who waits, press the old claim), or a fresh start. Measured (KILLGATE R36):
78% of successions hand something on (the bar is 60%); every road best on 13 to 36% of seeds;
gate:best 16.8 ±0.9%, −0.1 ±1.1 ~. **§10 is built.**

## 10. Proposal for the author (2026-12-18): what is built next

These three change play and move the gate's numbers, so they wait for the author's word. Each
default below is what will be built if he says go.

### A. Sicily's moments (step 3)

Every moment has a window, a predicate on the state and three roads, and the history's road is one
of them. "Checked" means checked in `HISTORY.md` (Sicily's century, 2026-12-18).

| # | Moment | Window, predicate | The three roads (the history's first) | History |
|---|---|---|---|---|
| 1 | Apulia without an heir | 1115-1140; Apulia's ruler dies with a child heir or none; Sicily holds or borders Calabria | sail and take it (a war on a claim); buy the barons; recognise the new duke | checked |
| 2 | A crown from a rival pope | 1125-1145; Sicily holds Apulia or binds it, and three or more provinces | take the crown from the antipope (authority up, Rome's regard down); wait for the true pope; buy recognition from Rome | checked |
| 3 | The pope in your hands | 1130-1160; Sicily wins a battle against the Papacy | release him for his blessing on your crown; hold him for land; let him go for nothing | checked (Mignano) |
| 4 | Across to Africa | 1135-1160; the realm holding Mahdia or Tripoli is weaker and at war elsewhere | take the coast (a war on a claim); make it pay tribute; trade only | checked |
| 5 | The crusade passes Greece | 1140-1160; a crusade is called and Byzantium is at war or bound to it | raid Thebes and Corinth for silk workers (a silk workshop at Palermo); take Corfu; stay home | checked |
| 6 | Peace with Rome | 1150-1170; Sicily and the Papacy at war or with regard under zero | terms: Rome recognises your land, you send no army north; fight on; pay | checked (Benevento) |
| 7 | The barons and the admiral | 1150-1175; a councillor of high skill and two provinces under 40 loyalty | keep him; dismiss him; let the barons have him | checked (Maio, 1160) |
| 8 | Africa rises | 1150-1175; Sicily holds land in Africa and a stronger realm of another faith borders it | hold it at a cost every year; let it go for a truce; fortify Mahdia alone | checked |
| 9 | The last heir | 1180-1200; the heir is a daughter and the house has a grown kinsman | a kinsman crowned by the barons (Tancred); the daughter, married to an emperor; the daughter, married at home | checked |

Pass: each fires in at least a quarter of Sicily's strategic runs; each road best on 15% to 70%
of seeds (section 7). Sicily's win stays inside the 10 to 35% band.

### B. A thread's third beat (step 1, the rest)

A thread now runs two beats. The third closes it, in one of three ways decided by the answers:

| Thread | Third beat | The three ends |
|---|---|---|
| The exile | You backed his claim, and won a war on his realm inside the claim | **set him on its throne, bound to you** (the realm is bound to you, its ruler named for him); keep the land you took and send him away (authority down); pension him at court (gold a year) |
| The bastard | You bought him off; 8 to 16 years later he asks for land | **a province, held as your vassal** (a new realm bound to you, ruled by him); a place on the council; refuse (a pretender's rising) |
| The preacher | You let the sect be; 10 to 20 years later its bishop asks to be recognised | **recognise it** (loyalty up there, authority down a little, the church resents it); suppress it now (men and loyalty); let it be (it spreads to a neighbour province) |

Default: build all three, measured with gate:best and each end forced in turn.

### C. The inheritance card (layer 4)

When a ruler dies, the new ruler's first card lists what the reign left open, read from the state:
an unpaid loan, a war, a claim not used, a thread with a person waiting, a law half changed. It
offers one road for each of up to three of them ("pay the bankers first", "make peace with
Aragon", "send for Tancred"), each a small, certain effect now (gold, a truce offered, the
thread's next beat brought forward). Default: built after A and B, measured on the share of
successions with something to hand on (60% or more, section 7).

## 11. Three more houses (2026-12-31)

The author: "pick 3 more houses to add sorry to" (read as "add story to"). Picked: **Byzantium and
Jerusalem of 1100, and France of 1347**. Why these: each has six hinge points that are choices and
not only events; they stand at three different sizes (15 provinces, 2 and 7 with great vassals);
and Byzantium and Jerusalem meet each other's and Sicily's story. The rules are §10 A's: once a
run, inside a window, when the state allows it, three roads, the history's first, the last always
open. History: `HISTORY.md`, "Three more houses' moments".

| House | Moment | Window | The three roads (the history's first) |
|---|---|---|---|
| Byzantium | The lord of Antioch and his oath | 1104-1125 | have him swear; claim the city; leave it to him |
| Byzantium | Venice asks for its charter | 1118-1135 | refuse; open the ports to its rivals; renew it |
| Byzantium | The crusaders at the walls | 1140-1200, a crusade marching | ferry them over; bread for oaths; shut the gates |
| Byzantium | The Venetians in the City | 1165-1182 | arrest them; fine them; keep their quarter safe |
| Byzantium | The road across the plateau | 1160-1182 | march; build up the forts; keep the peace |
| Byzantium | Two brothers from the Haemus | 1180-1197 | refuse them and take the tax; send troops; grant it |
| Jerusalem | A rich widow from Sicily | 1108-1122 | marry for the dowry; marry and keep her; decline |
| Jerusalem | Nine knights and a vow | 1118-1135 | a wing of the palace; the roads; refuse them |
| Jerusalem | The doge's fleet | 1120-1155 | promise a third of the city; hire it; sell it a harbour |
| Jerusalem | Ally or prize (Damascus) | 1138-1155 | march; sell them your knights; keep the alliance |
| Jerusalem | The road to Cairo | 1160-1175 | march; take tribute; stay at home |
| Jerusalem | An army at the springs | 1175-1195 | march to meet them; buy a truce; stay by your wells |
| France | The Estates and the tax | 1355-1368 | their grant and their terms; a poorer coin; send them home |
| France | A duchy without a duke | 1361-1385 | to a son of the crown; to the crown; sell it |
| France | A sickness of the mind | 1388-1402 | the princes govern; physicians; one hand on the seal |
| France | Murder in the street | 1404-1420 | pardon; pay for quiet; justice |
| France | A girl from Lorraine | 1425-1440 | an army; the doctors; send her home |
| France | The king's own companies | 1436-1450 | a standing army; leave it to the princes; disband |

One change from Sicily's: the answer itself carries everything it does, and the engine carries out
that same object (`src/engine/stories.js`), so a card cannot promise what the rules do not do. A
test plays all 54 answers against their cards. **Built but switched off in play**
(`tuning.js`, `moments.stories`) until measured; the numbers will be KILLGATE R43.
