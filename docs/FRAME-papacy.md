# Frame: the Papacy (approved 2026-12-23, built)

**Approved:** the author, 2026-12-23, to the three questions below: "1. Yes 2. Yes 3. I agree".
Built as option B in both eras (`src/engine/papacy.js`), measured in KILLGATE R38. Two changes
from the frame, found in building:

- **The pope's defenders are capped at the two nearest Latin houses.** With no cap, 14 houses
  from England to Poland answered Sicily's war (the map's sea lanes put most of Christendom within
  five provinces of Rome): no war on Rome could be won at all. Now the houses within three
  provinces of Rome, nearest first, at most two, each at a chance of 35%.
- **The rival pope is a claim, not the Schism.** A pope of your own gives the strongest other
  Latin house a claim on you (its wars on you cost it nothing) and every Latin house's regard
  falls; 1347's Schism machinery was not reused.
- A Muslim house that takes Rome is not offered a pope of its own.

## The author's words

> "fix the papcy issue. also, I don't think the papcy should be easily conquered or subjigated.
> that should be a major defining moment"

The first half is done (below). The second changes the rules of both eras and moves the gate's
numbers, so it is framed here first.

## What is wrong now (measured)

The Papacy is an ordinary realm of one province (Rome; Rome and Ancona in 1347). Nothing in the
rules treats it differently from a count's land.

- **It dies in most centuries.** Over 24 strategic runs of 1100, three on each house
  (`tools/_papacy.mjs`, a scratch tool): the Papacy is gone by 1200 in **20**, bound to another
  realm in 3 of the 4 left, and Rome has changed hands in **21**. It falls to whoever is next
  door: Apulia, the Empire, Hungary, Pisa, Venice, Sicily and realms founded in play.
- **Holding Rome makes you Rome.** A Latin crusade is granted by whoever holds the province of
  Rome (`holywar.js holyCall`), with a bonus when that is the preacher himself or his kin. A
  count who takes the city inherits the papal blessing, silently.
- **Popes marry and have sons.** The Papacy's ruler is drawn like any lord's: a wife, children,
  a son who inherits, a regency when he is a child, matches offered and taken.
- **The pope was drawn as a king** (fixed, below).

## The fix already made

The Papacy's ruler was male all along; his portrait wore a king's crown over a clean-shaven face
and hair to the jaw, and read as a woman. He now wears the papal cap of the twelfth century (a
tall white cone with a gold circlet at its foot) and white vestments, and the caption reads "the
pope, 34", not "ruler of the Papacy, 34". Display only: no end state moves.

## The design rule

**Rome is never just land.** Taking it, or bending the pope to your will, is a moment the whole
Latin world answers, and it is chosen, never stumbled into. The Papacy survives as an institution
even when its city is lost: popes fled Rome often (Avignon, 1309 to 1377, is 1347's starting
fact) and came back.

## Options

| | What | For | Against |
|---|---|---|---|
| A. Walls only | Rome's walls and garrison raised | Small change | Still ends as land; nothing happens when it falls |
| **B. Sanctity and a moment** | Four parts, below | Rome is hard to take, and taking it is a decision with three roads; the Papacy cannot die | Touches war, peace, succession and the holy war; both eras |
| C. Untouchable | The Papacy cannot be attacked at all | Simplest | No moment at all; the author asked for one |

**Recommended: B.**

### B, in four parts

1. **The pope is elected, not born.** No wife, no children, no regency, no matches. A pope
   comes to the throne aged 55 to 75 and is followed by an election: a new pope, with no
   succession shock and no partition. The pope of the era's start by name, once checked in
   `HISTORY.md` (from memory: Paschal II in 1100, Clement VI in 1347); later popes take papal
   names from a list.
2. **The Papacy cannot be annexed or bound.** Peace with it can take gold or a truce, never Rome
   and never vassalage. If it loses its last province it lives on in exile (as the popes at
   Avignon or on the run), keeps its regard and its say in crusades, and asks for Rome back.
3. **War on Rome is sacrilege.** A Latin realm that attacks the Papacy without a claim pays heavy
   authority, every Latin realm's regard falls, and Latin realms that like the pope may join his
   side. An Orthodox or Muslim realm that takes Rome draws the next crusade on itself (the target
   is Rome before any other).
4. **Rome in your hands: the defining moment.** Whoever occupies Rome meets a moment at court
   (the same machinery as Sicily's moments, so every realm meets it and the gate measures it),
   with three roads:
   - **A pope of your own.** The Papacy is restored under a pope you choose: bound to you in all
     but name for a generation. Crusades are granted to your house first. Every Latin realm's
     regard falls and a rival pope is raised against yours (1347's schism machinery, any era).
   - **Terms.** The pope is restored with his city for gold and his blessing: authority now,
     Rome's lasting favour.
   - **Hold the city.** Rome is yours as land. Excommunication: heavy authority loss every year
     until you let it go, and every Latin realm has a war on you that costs it no authority.

   Only when it was earned, by war on Rome, is this a choice; part 3 makes that war rare.

## Worked example

Hungary, 1160, at war with the Empire, which holds Rome as a vassal. Hungary's army takes Rome.
The moment: Hungary may restore the pope for 120 gold and his blessing (authority +8), raise its
own pope (crusades granted to it first; France, Castile and the Empire think the worse of it;
a rival pope is crowned by the Emperor), or hold Rome (authority −4 a year; every Latin realm
may make war on it freely).

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| The Papacy survives | Its end state over the gate's seeds, both eras | Alive in 90% or more of centuries; Rome held by the pope at the end in 75% or more |
| Taking Rome is rare and chosen | Occupations of Rome a century | Under one in four runs |
| The moment matters | Its roads forced, as Sicily's moments are | Each best on 15 to 70% of seeds where it comes |
| Nothing else moves much | gate:best, both eras, paired | No house out of band; the author's rule and the core hold |
| The pope is a pope | A test: no spouse, no children, age at accession | Always |

## Questions for the author

1. B as framed, all four parts? (Default: yes.)
2. Both eras? In history the pope sat at Avignon in 1347 (from memory, to be checked); the game
   starts him in Rome and Ancona. (Default: both eras, the 1347 start left as it is; the Avignon
   years belong to 1347's own frame.)
3. Hold the city: should it ever become permanent land, say after twenty years of
   excommunication? (Default: no; the pope in exile asks for Rome back for the whole century.)
