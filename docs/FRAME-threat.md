# Frame: threat over the century (draft, for the author's approval)

The author, 2026-12-14, on his Castile century: "Castile too hard early, too easy late:
first-winter Almoravid war decides the century; nothing threatened after 1121. Consider a softer
opening and a late rival or coalition."

## The problem with what exists

`tools/_castwars.mjs`, strategic play as Castile, 12 runs (2026-12-16, code after 3eec794):

| | 1100-25 | 1125-50 | 1150-75 | 1175-1200 |
|---|---|---|---|---|
| Wars declared on Castile, a living realm | 2.67 | 2.08 | 2.57 | 3.33 |
| Castile still alive (of 12) | 12 | 12 | 7 | 3 |

- Castile is attacked in its first year in 9 of 12 runs. The Almoravids declared 33 of the 85
  wars on it. None of the 12 won (gate:best: 16.5 ±2.6% at 200 runs).
- The bot is broken by that opening, or wears down later. The author survived it, outgrew his
  neighbours and was never threatened again. Both follow from two rules:
  - a rival chooses its war by the prize (`war.js prize`) and only against a weaker realm (the
    threat matter needs a neighbour 1.3 times stronger);
  - a coalition forms only against an attacker, in proportion to its infamy (`war.js`, `D.fear`).
  A strong realm that stops conquering is never opposed by anyone.

## The design rule

The danger a realm faces follows its standing, not only its first winter. A realm gets room to set
itself in order; a realm that towers over its neighbours draws their fear, whether or not it is
conquering. One rule for every realm, the player's and the rivals' (rule 7).

## Options

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| A. A quiet opening | No house declares war on any other in the century's first `openTurns` turns (4: two years). Holy wars, a vassal's rising and peace talks are untouched. | One check in `war.js`; every house's opening moves, so the cuts are refitted. | **Build.** General, not a Castile patch. Uclés (1108, from memory) stays possible. |
| A'. A Castile truce | Castile and the Almoravids start under a truce to 1104. | A line in `era1100.js`, no rule. | No: it mends one house and claims a truce the history does not show. |
| B. A league against the great | Every ten years, a realm whose power is `leagueRatio` (2) times that of every neighbour is feared. Its neighbours that think ill of it (attitude below 0: `pacts.js`) may league: an alliance among themselves for ten years. A league joins any war on the feared realm, and may declare one when it is together the stronger. | A new pact kind or a flag on the alliance; the bots weigh it; the screen names the league and why. | **Build.** It falls on a towering rival as on the player, so it also curbs the blob. |
| C. A late rising | A new power rises mid-century in a house's region: for Iberia the Almohads (from memory: risen in the Maghreb in the 1120s, in al-Andalus from 1147, victors over Castile at Alarcos in 1195; **unchecked**). | A scripted event per region, and its history checked first. | Not now. It fits `FRAME-story.md`, if that is approved. |

## Worked example (numbers tuned, not sourced)

Castile, winter 1130, under A and B. It came through 1100-01 untouched and took Toledo's border
from the Almoravids in 1106. By 1130 its power is 31; Aragon 12, Navarre 6, Toulouse 11, the
Almoravids 14. 31 is more than twice every neighbour's, so in the check of 1130 it is feared.
Aragon (attitude −12: "a strong neighbour", "it has grown by conquest") and Toulouse (−4) league;
Navarre, tied to Castile by marriage (+25), does not; the Almoravids think worse of Castile, but
a league is of one faith family (to decide: see below). Aragon and Toulouse together are 23, less
than 31: they do not declare, but they will both join the first war anyone brings on Castile,
until 1140. The player sees it on the Houses page: "Aragon and Toulouse are leagued against you:
you are more than twice the strength of every neighbour."

## Open for the author

1. Does a league cross faiths? (Recommended: no. A Christian-Muslim league against a Christian
   king happened but was rare; attitude already counts "another faith" at −20.)
2. Does the league declare war, or only join one? (Recommended: it declares when together
   stronger, at most once in its ten years.)
3. `openTurns`: two years for every house, or longer for the houses that start at war's edge?

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| The opening is quieter | `_castwars`, wars on the player in 1100-01, all eight houses | Castile 9 of 12 falls below 2 of 12 |
| A towering realm is still threatened | wars on the ladder's leader, by quarter | every quarter above 1 a living leader |
| The author's rule holds | the gate's "THE AUTHOR'S RULE" table | strategic beats careful and wide on most houses |
| Every house stays in its band | gate:best, then the cut refit | 10 to 35%, standard aim 15 |

## Status

Draft, 2026-12-16. Nothing built.
