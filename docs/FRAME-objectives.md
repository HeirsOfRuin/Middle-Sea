# Frame: victory objectives for each realm (approved 2026-11-29)

Approved with: objectives add Legacy and do not win alone; (the author) "they should be
presented with a list of historically plausible objectives for their realm": every realm,
the six historical houses included, chooses its three from a list for that realm.

The author, after the second playtest (2026-11-29): "Victory objectives for each realm
is useful."

**Built (2026-11-29)**: `src/data/objectives.js` (six or seven aims for each historical
house, their history unchecked in `HISTORY.md` §4), `src/engine/objectives.js` (a list made by
rule for every other realm and a founded house; three chosen at a new game; "all century" aims
tracked each half-year; 0.1 Legacy each met, for every house alike; good play values an aim's
land and realms as war targets). The tutorial takes Sicily's first three. Measured in
KILLGATE round 7.

Before it was built: the history is checked before
an objective is written into the game, and the reward is measured.

## 1. What they are

Each realm has three objectives for the century, shown from the first winter on the
Menu and as a small banner on the map. They say what this house wanted in 1100,
in a line each, and where on the map.

- **The six historical houses** get objectives from their history (to be checked in
  `HISTORY.md` before use). Drafts:

| House | Objectives |
|---|---|
| Byzantium | Retake Antioch · Hold Nicaea and the Aegean coast · Bring Rum to terms (bind or take Konya) |
| Sicily | Unite the Hauteville lands (Apulia and Calabria) · Take Mahdia · A crown: bind Capua and Apulia |
| León and Castile | Hold Toledo all century · Take Zaragoza or Valencia · Bind Aragon or Navarre |
| Rum | Retake Nicaea · Bind the Danishmends · Hold Konya all century |
| Jerusalem | Take a port (Acre or Tyre) · Take Ascalon · Hold Jerusalem all century |
| Hungary | Take Dalmatia · Bind Croatia · Hold Transylvania all century |

- **Every other realm, and a house you found**, gets three from rules: hold your
  capital all century; take the richest province on your border of another faith;
  end the century with twice the land you began with (or bound to you).

## 2. What they give

**Recommendation: Legacy, not a second way to win.** Each objective met adds a fixed
amount to Legacy at the end (proposed 0.1 each, so all three is worth about a third of
what a winning century earns). The win stays as it is (Legacy 1.1 and the top third; the top quarter since 2026-12-01), so
objectives steer play without becoming a checklist that wins by itself. The author's
own rule from another game holds here too: "I don't think winning should be reliant on
fitting a list of traits."

An objective met is shown at once (a line in the report and a mark on the banner).
One lost again (Antioch taken, then lost) is unmet again.

## 3. What it must not do

- An objective must be reachable by more than one style: Byzantium's Antioch can be
  taken by war, inherited by marriage, or bound after a crusade.
- Meeting objectives must not be the best single strategy on most seeds. Measured:
  strategic play with and without steering toward objectives, per house.
- No objective may be a trap: one that is met mostly by runs that then lose is
  rewritten.

## 4. Questions for the author (the default if unanswered)

1. Objectives add Legacy (0.1 each), and do not win by themselves? *(Default: yes.)*
2. Should a house you found choose its own three from a list instead of being given
   them? *(Default: yes, chosen on the creation screen.)*
