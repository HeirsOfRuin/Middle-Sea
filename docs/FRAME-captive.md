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

Approved 2026-12-09. Nothing built. Order of work, once the round-21 gate is done:
1. the rule in the engine (`armies.js` beside the battle death; a captive's state; the two cards
   in the matters), with Bohemond held at the 1100 start (`era1100.js`);
2. `test/verbs.test.js` and a test of each card's answers; the golden set re-written, the commit
   saying so;
3. `npm run gate` and `npm run gate:check` re-run, the numbers in the commit with run counts.
