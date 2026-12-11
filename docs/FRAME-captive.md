# Frame: a ruler taken in battle, and a captive ruler (approved 2026-12-09: "I agree")

The author, 2026-12-09, on a captive king (FRAME-era2): "Yes, and make this an event that can
happen, instead of a king dying in battle, he can also be captured, like at Poitiers".

Approved as written, at the defaults of its three questions (SPEC decisions, 2026-12-09): both
eras, 6% taken, the heir may be crowned after four years. Every number is a starting value to be measured. Building waits until the
round-21 gate is done, and it changes the engine's numbers, so it re-runs the golden set and
the gate.

## The problem with what exists

A ruler leading in person in a lost battle dies 4% of the time (`D.battleDeathLost`; 1% in a
won battle, `D.battleDeathWon`; `armies.js`). Nothing else can happen to him. History says the
other outcome was as common for kings, and often worse for the realm:
- **John II of France**, taken at Poitiers on 19 Sept 1356; his son Charles governed; the ransom
  was set at three million écus at Brétigny in 1360, with land ceded; John died in London in 1364
  (`HISTORY.md` §12).
- **David II of Scotland**, taken at Neville's Cross in 1346, held until 1357 for 100,000 marks
  paid in instalments (§11).
- **In the first era too:** Bohemond of Antioch was taken in 1100 and ransomed in May 1103 for
  100,000 bezants; Baldwin of Edessa was taken at Harran in 1104 and freed about 1108 (§12). The
  map of 1100 starts Bohemond free, which is wrong: he was a prisoner in the winter of 1100.

## The design rule

**A captive ruler is still the ruler, and his absence tests the realm's authority.** The realm
is governed by a regent, as for a child heir (built 2026-12-03); the captor holds a price; both
sides answer on cards, the player and every rival by the same rule.

## How it works

**1. Capture.** A ruler leading in person in a lost battle: dies 4% (unchanged), is **taken 6%**.
In a won battle: dies 1% (unchanged), taken 0. A son leading the army is taken on the same terms
as he now falls. The captor is the winning realm.

**2. While captive.**
- He stays ruler; his heir or his queen governs as regent, with the regency rule's aid (the same
  numbers as for a child heir). A realm with no adult kin gets the council's best as regent.
- His authority falls by 2 a half-year while he is held (a king who is not there loses his hold).
- He cannot lead an army, marry, or answer the court in person; matters that need him wait or go
  to the regent.
- He can die in captivity of age, by the age table.

**3. The captor's card** (each answer best somewhere):
- **Name a ransom**: a price in gold, by default ten times his realm's half-year income;
- **Ask terms**: land or a peace in exchange (the peace talks' rules price the land);
- **Keep him**: no price yet; while held, his realm's war score counts against it (a realm whose
  king is a prisoner bargains from weakness).

**4. The captive's realm's card:**
- **Pay**: the ransom in full, or **in instalments** over up to ten half-years (David II's way);
  a missed instalment returns the matter;
- **Cede the terms**;
- **Leave him**: no payment. After four years held, the realm may **crown the heir**: the
  captive is set aside, the heir succeeds with the succession test, and the old ruler, if ever
  freed, is a claimant (the vassal rules already carry a claimant).

**5. Freed.** He returns with his authority as it fell while held. A ransom paid in full costs
the realm's treasury, not his standing; terms that cede land cost authority as a lost war does.

**6. One rule for all.** Rivals capture, hold, price and pay by their policy parts; the player
answers on cards. `test/verbs.test.js` holds it.

## Worked example (starting values)

Poitiers, summer 1356. John II (37) leads France in person against the Black Prince and loses.
The roll: 4% dies, 6% taken; he is taken. Charles (18), the Dauphin, is regent. John's authority,
say 55, starts falling by 2 a half-year. England's card: Edward names a ransom (France's
half-year income of about 180 gold, so 1,800) or asks terms (Aquitaine enlarged). France's card:
pay in instalments, cede, or leave him. A France that leaves him four years may crown Charles,
and John becomes a claimant. Meanwhile his provinces' loyalty is tested against a regent's reach:
the Jacquerie of 1358, from memory, is the kind of rising the rules already produce.

## Questions for the author (the default if unanswered)

1. **Both eras** (default): capture is a rule of the one engine, and 1100 has it in its history
   (Bohemond, Baldwin of Edessa); Bohemond then starts the 1100 era as a captive, as he was. It
   moves the first era's numbers, so the gate is re-run. Or **the second era only**.
2. **The odds**: taken 6% in a lost battle where the ruler leads, on top of the 4% death (default),
   or higher.
3. **Crowning the heir** after four years held (default), or never (he stays king until freed or
   dead).

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| Capture is not decoration | `npm run gate:check`, capture off | Changes the end state on 10% of seeds or more |
| It tests authority | Provinces lost while a ruler is held, against a child-heir regency | Comparable; measured, no target yet |
| Each answer is best somewhere | The cards' arms in the gate | Pay, cede, leave; name, ask, keep: each best on some seeds |
| It does not end games by itself | Strategic play's win rate on seeds where the ruler was taken | Within 15 points of seeds where he was not (to be agreed) |
| The core holds | THE CORE and THE AUTHOR'S RULE tables | Unchanged within noise, or put to the author |

## Status

Approved 2026-12-09. **Built 2026-12-10** (`src/engine/captive.js`), in both eras' engine;
measured by the gate (below, when it lands).

What was built, against the text above:
- **Capture.** In a lost battle, a ruler leading in person who does not die is taken with a chance
  that makes 6% of such battles (`D.captive.taken`; never as well as killed). A son leading the
  second army is taken on the same terms. The captor is the winning side's leader. Each roll has
  its own stream, so with capture switched off (`noCapture`) the twelve golden centuries end
  byte-identical to round 21's record: the rule moves nothing it is not meant to.
- **While held.** He stays ruler; authority −2 a half-year; he cannot lead (`war.js
  leadsInPerson`), marry, father children or make a match at home; he can die of age; a held son
  cannot be placed by the family's acts; a held son who inherits rules in captivity. The realm's
  matters are answered as before ("go to the regent"). **Not built:** a regent with his own
  chance to seize the throne, as a child heir's has; nothing in the frame asked for it.
- **The captor's matter** (`captive`): name a ransom (10 half-years of the realm's income; a son
  half that), ask the richest province of theirs that touches the captor's land, or keep him
  (asked again after two years). Kept while the two are at war, his realm's war score counts
  against it: +0.1 a half-year to the captor's side (a battle won is 0.25).
- **The captive realm's matter** (`ransom`): pay in full, pay in ten half-yearly parts (freed on
  the first), give the land asked, crown the heir once he has been held four years, or leave him
  (asked again after two years). Only what the captor asked is offered, so the matter has two to
  four answers (every other matter has two or three; `test/matters.test.js` says so). Crowning
  sets him aside: the heir succeeds by the succession rule, and half the time the old ruler comes
  back later as a pretender (the existing `pretender` matter), which is how "a claimant if ever
  freed" is built.
- **A missed instalment** returns as a matter (`owed`): pay the rest now, or refuse (authority −6,
  infamy +1, and the captor may make war on the realm without cost for five years: the existing
  claim rule).
- **Bohemond** starts 1100 held by the Danishmends (`era1100.js`); his ruler is still generated,
  as every rival's is.
- **One rule for all.** Every realm's captor and ransom answers come through the matters, the
  player's on the screen, every rival's by `policy.js matterAnswer`. `test/captive.test.js` tries
  each answer on a made state.

A first look, 16 centuries of strategic play (2 seeds a house, not a measurement): about 25
rulers taken a century across the map; of 398, 141 ransomed (12 whole, 129 by instalments), 19
freed for land, 40 set aside for the heir, 53 died held, 10 freed when the captor's realm fell;
most of the rest went down with their realms. The player's ruler was taken in 4 of 16 runs.

To measure (the gate, `CAPTURE` table; `sim/matters.js` for each answer):
- good play's wins on seeds where the ruler was taken against seeds where he was not;
- strategic play with capture against the same seeds without (`strategic/no capture`, 8 arms);
- THE CORE and THE AUTHOR'S RULE against round 21;
- whether paying is ever chosen enough to matter: a ransom of 10 half-years' income is
  historical (David II, John II) but heavy; if no realm can pay, the price is the number to bring
  to the author, not to change quietly.

**Measured 2026-12-11** (`docs/KILLGATE.md` R22c, 70,400 runs on `7bab640`), against the table
above:
- Not decoration: capture off changes the end state on 40 of 40 seeds. **Pass.**
- Does not end games by itself: good play's wins where the ruler was taken 14.5 ±1.8% against
  30.0 ±1.3% where not, 15.5 points, at the edge of the 15 proposed; but the paired gap with
  capture against without is −0.9 ±1.3 ~, so most of the split is which runs fight in person.
  **Pass on the paired measure; the 15-point line is for the author to agree.**
- The core holds: authority worth 21.4 points against 23.0, inside the noise. **Pass.**
- The author's rule: strategic play ahead of wide past the noise on 4 of 8 houses (6 of 8
  without), Castile and Rum falling below; Jerusalem loses 7.5 ±3.7 points of wins. **Put to the
  author.**
- Paying: chosen 0.6 times a run against 8.4 by instalments and 16.5 leave. The whole price is
  almost never paid. **Put to the author.**
- Provinces lost while held, and each answer best somewhere: not yet instrumented.
