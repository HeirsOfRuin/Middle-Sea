# Frame: the second era, and the game's title (approved 2026-12-09: "I agree, and go to 1453")

The author, 2026-12-09: "Next let's begin outlying our next era for middle Sea... Though I would
like to improve the title, I'm not a huge fan of it"

Approved as recommended, except the span: the era runs to 1453 (section 4). The seven rulers
and the era's bounds are checked in `docs/HISTORY.md` §9; everything else below is from memory
and **unchecked**: no ruler, date or border goes into the game until `HISTORY.md` holds it.

## 1. Where this sits

DESIGN §10 puts the next era at the end of Phase 5 ("All six houses at that depth ... Then the
next era"). Phase 3 (calibration) was approved on 2026-12-08 and is under way; round 21 is
measured (`8b1001b`). Phases 4 (one house at full depth: events, era goals, the tutorial) and 5
(breadth) have not started.

**Recommendation: decide the era and the title now, check its history now, build it later.**
- Now: choose the era, its span and its first houses; check the history into `HISTORY.md`. That
  work is slow, cheap and blocks nothing.
- After Phase 3: build the seam (section 2, piece A). It is a neutral refactor, proven by the
  golden set, and it makes every later piece cheaper.
- After Phase 4: build the era's world and its major mechanic.

The reason for that order: Phase 4 writes the first era's events, goals and tutorial. If the
second era is built before Phase 4, every one of those pieces is designed for two eras before it
has been proven for one. Moving the era ahead of Phases 4-5 is the author's call; the cost is
that work done twice.

## 2. What a second era costs (counted in the repo, 2026-12-09)

The SPEC says "an era is data". Today that is only half true (failure mode F10: assumptions
outliving the scope that justified them):

- 34 files import `src/data/era1100.js`, 17 of the imports inside `src/engine/`.
- 145 lines outside the generated map mention 1100. The year is `1100 + t/2` (`game.js`); Legacy
  weighs "1100 wealth" (`legacy.js`); a realm starts with "its custom of 1100" (`laws.js`);
  objectives are drawn "from its position in 1100" (`objectives.js`).
- `tools/build-map.mjs` builds the map from era 1100's provinces. A new era has other borders and
  other provinces (Bithynia, Serbia, Lithuania, Muscovy), so the map is built per era.
- Era-bound data beyond `era1100.js`: advances, the troop roster (`OUTREMER`), objectives, names,
  matter texts, trade routes, colours, the difficulty and hard cuts.
- Era-bound rules: `holywar.js` (crusade and jihad, the faith families).

The work comes in four pieces:

| Piece | What it is | Proof it is done |
|---|---|---|
| A. The seam | An era object chosen at `newGame`, kept in the save; every era-bound import read through it; the year from the era's start; `build-map` takes an era. Old saves migrate as era 1100 | The twelve golden centuries end byte-identical; `gate:check` passes; a fixture of the last shipped save loads. Every hit for `1100` and `era1100` audited (F10's detector) |
| B. The era's world | Provinces and borders at the start year, realms, rulers and families, customs, house styles, objectives, names, troop names, advances, routes | Every ruler and border in `HISTORY.md` with a source |
| C. The era's major mechanic | One, framed and measured as holy war was for 1100 | Its own frame, approved before it is built |
| D. The gate | The core table, the author's rule, each house between the 10% floor and the 35% ceiling | A full run of the new era's arms (about another 24 hours a run on four cores) |

## 3. Which era

The SPEC's list, judged on what made 1100 work: many states of comparable weight, a core that is
one person's standing tested at succession, and history that can be checked.

| Era | Fit to the core | States of comparable weight | Engine reuse | Its major mechanic | Verdict |
|---|---|---|---|---|---|
| **The Pestilence, 1347** | Strong: plague kills rulers and heirs, so succession is tested more often | Many (France, England, Castile, Aragon, Naples, Hungary, Serbia, Byzantium, the Ottomans, the Mamluks, the Golden Horde, Venice, Genoa, Poland, Lithuania, the Marinids, Granada, the Ilkhanate's successors) | Highest: the same faiths, most cultures, troop kinds, and holy war (Ottoman ghaza; late crusades) | The plague | **Recommended next** |
| The Successors of Alexander, 323 BCE | The best of all: every realm is one general's standing and the army's loyalty | Good (Ptolemy, Seleucus, Antigonus, Lysimachus, Cassander, Epirus, Syracuse, Carthage) | Lowest: new faiths, cultures and roster (phalanx, elephants); no holy war | Legitimacy: the Argead kings and Alexander's body | **Third era** |
| Justinian and the Sasanians, 527 | Good | Few (five or six real powers) | Middling | Also a plague (541): pick one plague era first | Later |
| The Ottoman rise, 1453-1600 | Middling | Few and large: weak map painting | Middling | Two at once (gunpowder, the Reformation); the Atlantic is off the map | Later |
| Rome and Carthage, 264 BCE | Weak: Rome is a republic; republics are not built (Venice is listed as large work) | Few | Low | | Not before republics |
| The Iron Age, c. 900 BCE | Unknown | Unknown | Low | | Sources too thin to ground |

**Why the Pestilence goes second, ahead of the Successors:**
1. **It proves the seam with the least confusion.** The rules carry over almost whole, so when
   the gate moves, the cause is the era's data and its one new mechanic, not a new engine.
2. **Its mechanic presses on the core rather than beside it.** Holy war was a second subject
   beside authority; plague acts through it: deaths in the family, empty provinces, revolts.
3. **The author knows the century.** Age of Chivalry and A Knight's Measure are fourteenth
   century; the history can be checked better than the tertiary sources 1100 rests on.

**The risk:** it is the era least new to play. A player could read it as "1100 with plague".
The answer is that its second half plays differently: free companies that do not go home at
peace, a Church split between two popes, and bombards that make walls a poor bet after about
1420. Each of those is small and stays only if measured to matter.

## 4. The recommended era, outlined (unchecked)

**Span: winter 1347 to 1453, 212 turns** (the author's choice; the recommendation was 1347 to
1447, 200 turns). What the longer span changes:
- a game is 6% longer than a century of 1100, about a quarter of a session more;
- the era's gate runs 6% longer, and its tables are compared within the era, not with 1100's;
- the year is worked from the era's start (`1347 + t/2`), and the era's end is a number in its
  data, not 200 turns in the engine (the seam, piece A);
- the end falls on the fall of Constantinople. It is still not scripted: whether the city falls,
  and to whom, is played.

**A first seven houses**, chosen as 1100's were: one easy start, one hardest, spread over the map.

| House | Ruler in 1347 (unchecked) | Why it plays |
|---|---|---|
| Hungary (the tutorial) | Louis I, invading Naples to avenge his brother | Strong, stable, with a claim to pursue |
| France | Philip VI of Valois, after Crécy, with Calais under siege | A crown weaker than its princes |
| England | Edward III | A small base with land across the sea |
| Castile | Alfonso XI, dies of plague before Gibraltar in 1350; then Peter against his half-brother Henry | Succession broken by the plague in the first years |
| Serbia | Stefan Dušan, crowned emperor in 1346, dies 1355 | An empire made by one man: can the heir hold it? |
| The Ottomans | Orhan, a beylik in Bithynia; Gallipoli in 1354 | The underdog that must grow |
| Byzantium (the hardest) | John VI Kantakouzenos with the young John V, after civil war | A few provinces and a great name: Jerusalem's role |

**Changed 2026-12-16** (the author: "a good variety in width, breadth, depth, and play styles";
SPEC): eight houses, Hungary, France, England, Aragon, Lithuania, the Mamluks, the Ottomans and
Byzantium. Castile and Serbia are rivals. HISTORY §9b-10b.

Others for later: Aragon (Peter IV), Naples (Joanna I), Poland (Casimir III), Lithuania
(Algirdas, pagan), the Golden Horde (Jani Beg), the Mamluks (al-Nasir Hasan, a boy ruled by his
emirs), the Marinids, Granada, Venice and Genoa (republics, still large work).

**The major mechanic: the Pestilence.** A sketch for its own frame, not a design:
- It comes in waves (1347-51, then returns about every ten to fifteen years) and spreads along
  the trade routes and sea lanes the engine already has. The trade a player builds pays, and
  carries death in. That is the era's trade-off.
- A stricken province loses levy and income for some years; the ruling family, heirs and
  councillors die at raised odds; unrest rises where the lord squeezes the survivors.
- It is answered by matters, each answer best somewhere and measured like a policy part: close
  the ports (trade lost, spread slowed); hold wages down by law (income kept, revolt risked) or
  let them rise (income lost, loyalty kept); flee the court. Persecution in the plague years is
  history and will be framed with care before it is written as a choice, if at all.
- **First-pass rule:** no new population number. The plague works through wealth, levy, deaths
  and loyalty, which the engine already has. A population number is added only if the gate shows
  the plague is decoration without it.

Carried over: holy war (Ottoman ghaza against crusade calls), with the call's targets moved.

## 5. The title

What a title has to do: last across every era from 1000 BCE to 1600 CE; name the core (a person's
standing, tested at each succession) rather than the map; read on a phone's title page; not be
an existing game. The collision check below is a quick web search, not a trademark search.

| Title | For | Against | Taken? |
|---|---|---|---|
| **Borrowed Crowns** | The SPEC's own words: "a realm held on borrowed authority cracks". Every heir inherits a share and must earn the rest. Era subtitles read well: *Borrowed Crowns: The Crusades, 1100*; *Borrowed Crowns: The Pestilence, 1347* | Says nothing of the sea or the map | No game found |
| Heirs of the Middle Sea | Keeps the sea and the old name; points at succession | Long on a title page | No game found |
| Oikoumene | Greek "the inhabited world", used from Herodotus to Byzantium: true of every era on this map | Hard to read and to say (ee-koo-MEH-nee) | No game found |
| Mare Nostrum | Period colour | Rome's word for one era; taken by board games (Mare Nostrum: Empires) | Yes |
| Inner Sea | Short | GMT's Ancient Civilizations of the Inner Sea; Pathfinder's region | Close |

**Recommendation: Borrowed Crowns**, with the era as subtitle.

What a rename touches: the title page, the PWA manifest's name, the itch page, the headings of
SPEC and DESIGN. What it does not touch: the save key `middlesea.save` (saves are contracts) and
the repository's name.

## 6. Questions for the author (the default if unanswered)

1. **The era:** the Pestilence, 1347 (default); the Successors, 323 BCE; or another.
2. **The span:** 1347 to 1447, 200 turns (default); or to 1453.
3. **The order:** history now, the seam after Phase 3, the era after Phase 4 (default); or the
   era ahead of Phases 4-5.
4. **The title:** Borrowed Crowns (default); Heirs of the Middle Sea; Oikoumene; or his own.
5. **The first houses:** the seven in section 4 (default), or his list.

## 7. What will be measured, when built

| Claim | Instrument | Pass |
|---|---|---|
| The seam changes nothing in 1100 | `test/golden.test.js` | Twelve centuries byte-identical |
| Old saves load | `npm run fixture`, migration test | The last shipped save loads as era 1100 |
| The new era keeps the author's rule | `npm run gate` on the new era | Strategic beats careful and blob on most houses |
| Every house is playable and none is trivial | The gate's difficulty table | Each house between 10% and 35% strategic wins |
| The plague is not decoration | `npm run gate:check` with the plague switched off | Changes the end state on at least 10% of seeds |
| The plague tests succession | Successions per century, plague on and off | More successions with it; measured, no target set yet |
| Each answer to the plague is best somewhere | The matters' arms in the gate | Every answer best on some seeds |

## Status

Approved 2026-12-09 (SPEC decisions). Answers: (1) the Pestilence; (2) to 1453; (3) the
default order; (4) Borrowed Crowns; (5) the seven houses.

Done the same day: the rename of every name a player reads (title page, page title, installed
app's name); the internal names stay `middle-sea` so saves and installs carry over. The seven
rulers and the era's bounds checked into `HISTORY.md` §9. Three of the seven die by 1355
(Philip VI and Alfonso XI in 1350, Dušan in 1355): the era tests the heir early, by history.

Done later the same day: the seven families (`HISTORY.md` §10) and a first draft of who held
each of the 212 provinces in 1347 (§11: about a quarter checked, the rest from memory and marked).
What it found that bears on the design:
- **The first year is crowded, by history.** The plague is in Constantinople by summer 1347 and
  at Messina by autumn; Calais falls in August; the Marinids take Tunis in September; Louis of
  Hungary marches on Naples in November. The era's first summer must not be a quiet one.
- **The houses start knotted by marriage.** Orhan is John VI's son-in-law; Louis's queen is
  Charles IV's daughter. The marriage rules carry it; nothing new.
- **Three realms start with their ruler absent or a child**: Scotland (David II a prisoner in
  England), the Mamluks (a boy sultan), Sicily (a boy king). The regency rule of 2026-12-03 is
  already built for a child heir; a captive king is not modelled.
- **The Empire in 1347 is a dozen powers**, not the one realm the 1100 map draws: Charles IV of
  Bohemia, elected against Louis IV of Bavaria, who dies in October 1347. How the Empire is drawn
  needs its own decision when piece B is built.
- **About 18 provinces are missing** for 1347 (Thessaly, Epirus, Rhodes, Caffa, Ragusa,
  Gallipoli, Calais and others, §11). Caffa matters most: it is where the plague enters.

Second pass, the same day: the weak rows of the draft map checked (`HISTORY.md` §11). Five
holders moved (Konya, Ankara, Erzurum, Kiev, Murom). One finding bears on the design: **the plague
killed rulers and whole lines, by history.** Alfonso XI (1350); Simeon of Moscow with his sons
(1353), which put Moscow in his brother's hands; Edward III's daughter Joan (1348); Philip VI's
queen (1349, one source). The plague's frame should make a ruler's or an heir's death in a wave
real but rare, and measure how often it changes a house's line.

Third pass, the same day: every one of the 212 provinces now has a holder that is either sourced
or marked judgement (nine border provinces, after two searches each; `HISTORY.md` §11).

**The plague's frame is approved** (`docs/FRAME-plague.md`, 2026-12-09): waves spreading along
sea lanes and routes; levy and tax cut, never the wealth Legacy counts; deaths in the ruling family
at raised odds; four matters to answer it. The persecutions are not in the game (the author).

**Two decisions the history raised for piece B**, both taken 2026-12-09 as recommended (SPEC
decisions); the captive king widened by the author to capture in battle (`docs/FRAME-captive.md`):
- **A captive king** (Scotland: David II held in England 1346-1357). Recommended: a captive ruler
  stays ruler; a regent governs with the regency rule already built for a child heir; his ransom
  is a matter for his realm and a price his captor names (the peace talks' ransom rule).
- **The Empire in 1347.** Recommended: draw it as its real princes (Bohemia, Bavaria, Austria,
  Saxony and the rest as realms), bound to an emperor by the vassal rules, not one realm; the
  title of King of the Romans as a matter between them. Charles IV starts as King of Bohemia
  holding the title.

2026-12-10, while the round-22 gate ran: the 1347 holders of the 19 provinces the map lacks
(`HISTORY.md` §11, after the table; Karasi stays judgement, Moldavia is not yet a realm), the
plague's first wave by region as the played wave's target (§13; `FRAME-plague.md`'s measurement
table), and the seam's inventory and recommended shape (`docs/FRAME-seam.md`, a draft for when its
turn comes). The seam's frame found one trap: the phone's bundle copies imports instead of
keeping live bindings, so an era swapped by reassigning a binding would play on in Node and fail
on the phone. After Phase 3: the seam (piece A). After Phase 4: the era
(pieces B to D), the plague with its own frame first.

2026-12-16: the seam, the world of 1347 and the plague are built ahead of Phase 4, as a first
pass to playtest (the author: "the new era is playtest-able"; SPEC). Its gaps (the provinces
closed 2026-12-22, below): 19 of 1100's
provinces are not in it; it uses 1100's research tree and buildings; its house cuts are being
fitted (KILLGATE R26).

2026-12-22, at the author's word ("Go ahead with the 1347 map, and give it a slightly different
feel/style/theme"; SPEC): the twenty missing provinces are in the era (`era1347.js` ADDED, their
holders from `HISTORY.md` §11), drawn on 1347's own grid (`tools/build-map.mjs --era=era1347`
writes `src/data/map-era1347.js`; 1100's map is byte-identical), and 1347 wears its own page, a
portolan chart (`styles.css`, `data-era`; `map.js` draws the rhumb lines and the rose). Still
1100's: the research tree, the buildings and the trade routes.

**2026-12-22: the era's own systems** (SPEC 2026-12-22; HISTORY §14). Piece D's research tree,
buildings, routes and troop names are built: `advances.js`, `buildings.js` and `trade.js` hold a
table for each era and fill the exported one in place on `onEra`; `era1347.js` ARMY renames the
troops. The late-century rules this frame named (free companies, the Western Schism) are next,
each framed for the author before it is built; the bombards are an advance now, not a rule.
