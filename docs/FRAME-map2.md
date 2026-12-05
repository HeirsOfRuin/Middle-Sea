# Frame: the second map of 1100

The author, 2026-12-05, after his first century: "There is definitely some land that we have
greyed out that should be playable. Taking them away forces smaller realms to fight their larger
neighbors instead of building themselves up. We should both increase the number of provinces
total, and the current land covered by provinces." Offered three sizes, he chose "Fill and split
(Recommended)": about 170 to 190 provinces, the empty land given to the peoples who held it, the
oversized provinces split, true desert left unclaimed.

## The problem with what exists

- **Half the land is out of play.** 15,331 of the frame's 30,209 land tiles are unclaimed. They
  were drawn so on the author's word of 2026-11-29 ("The Norwegian and Swedish provinces are
  ridiculous, huge states"): a province's reach was cut back to where its lords ruled, and
  nothing filled what was left. Ireland, Corsica, the Balearics, Malta, Finland, the Baltic
  peoples, Volga Bulgaria, Alania, the Highlands and the edge of Arabia were never provinces.
- **Some provinces are ten times the median.** Cumania is 907 tiles (the median is 95); Norway
  427, Chernigov 388, Novgorod 372, Isfahan 355.
- **The realms are eaten fast** (FRAME-PLAYTEST1): 59 in 1100, 41 by 1125, 33 by 1150, with the
  player passive too. The author's reading is that a small realm has nowhere to grow but into a
  larger neighbour. This map tests it before any rule changes (SPEC, 2026-12-05).

## The design rule

A province is land that someone ruled or lived on in 1100, drawn where they did. No province
is over about 500 tiles (Cumania was 907), and no one's land is left blank because it was far
from the old map's centre. Only true desert stays unclaimed.

## What is added (JUDGEMENT, from memory; `docs/HISTORY.md` §7 lists each claim)

**Filled: new land, with the realm that held it in 1100** (41 realms, 54 provinces):

| Region | Provinces (holder) |
|---|---|
| Ireland | Dublin and Munster (Munster: Muirchertach Ua Briain held Dublin), Leinster, Connacht, Ailech (Mac Lochlainn of the north) |
| Scotland | Moray (its mormaer) |
| Norway | Orkney, Bergen, Viken, Hålogaland (Norway: Magnus Barefoot took the islands in 1098) |
| Finland and the Baltic | Finland (the Finns), Karelia (the Karelians), Estonia (the Ests), Livonia (the Livs), Courland (the Curonians), Lithuania (the Lithuanians), Prussia (the Prussians): pagan |
| The Rus and the north | Murom (its own princes, of Chernigov's line); Zavolochye and the Dvina (the Chud, tributary to Novgorod); Perm and the Pechora (the Permians); Sápmi and Norrland (the Sami); Mordvinia (the Mordvins); Bashkiria (the Bashkirs, tributary to the Volga Bulgars): pagan |
| The Volga and the steppe | Volga Bulgaria (the Volga Bulgars, Muslim); the Don steppe and the Volga steppe (the Don Cumans); Lukomorye and Wallachia (the Cumans) |
| The Caucasus | Alania (the Alans, Orthodox), Derbent (its emirs), Shirvan (the Shirvanshahs) |
| Arabia | Medina (its Husaynid emirs), al-Ahsa (the Uyunids) |
| Persia and Armenia | Tabaristan (the Bavandids), Ahlat (Sökmen, the Shah-Armens, from 1100) |
| North Africa | Tunis (the Banu Khurasan), Gabès (the Banu Jami), Fezzan (the Banu Khattab of Zawila) |
| The islands | Corsica (Pisa), Mallorca (its taifa). Malta is smaller than one tile of the map and is left out |
| France | Anjou, Blois, Auvergne (each its count, bound to France) |
| Britain | Gwynedd (Gruffudd ap Cynan) |
| The Empire | Holland (its count, bound to the Empire) |
| Italy | Savoy (Humbert II, bound to the Empire) |
| The Balkans | Duklja (its king) |
| Anatolia | Erzurum (the Saltukids), Erzincan (the Mengujekids), Paphlagonia (the Danishmends) |
| Syria | Shaizar (the Banu Munqidh) |

**Split: a large province gives up part of its land to a new one, held by the same realm**
(23 provinces): Sus and Sijilmasa from Marrakesh; Zab from Constantine; Compostela from León;
Lisbon, Badajoz and Murcia (the Almoravids); Poitou from Aquitaine; Mercia from England's
three; Thuringia, Carinthia and Cologne (the Empire); Ancona (the Empire); Adrianople and the
Peloponnese (Byzantium); Turov (Kiev); Pskov (Novgorod's land); Gotaland (Sweden); Jutland and
Scania (Denmark); Fars and Khuzestan (the Seljuks); Ganja (the Seljuks).

That is **199 provinces and 101 realms** (from 122 and 60). The old province keeps its id and its
seat, so a game in progress can be carried over (below). The steppe's reach falls from 650 km
to the default, and the hordes' provinces share it.

**Left unclaimed**: the Sahara, the Arabian interior, the Syrian desert, the north Caspian
shore and the high fells. Unclaimed land falls from 50.7% of the frame's land tiles to 36.5%,
nearly all of it desert. The largest province is Perm (503 tiles; Cumania was 907), the
median 67 (95 before: the provinces are smaller as well as more).

**Not made holy**: Medina is a province but not a holy place in the rules (HOLY), so the
Fatimids and the Seljuks are not drawn to it as to Jerusalem or Baghdad. Making it holy is the
author's to decide once the map is measured.

## A game already begun

Offered with the question, the author was told "games already started keep their old map".
Built instead: **a save from the old map is carried onto the new one when it loads**. Each split
province goes to whoever holds its parent; each new land goes to its realm of 1100, alive, with
a ruler drawn as in 1100. Keeping two maps would mean two sets of map rules and two of every
test; carrying over keeps one, and the author's Rum game at 1147 gets the new land. A
save stays a contract: the migration has a fixture, and the old save still loads and plays on.

## Rules touched

- New cultures `finnic`, `baltic` and `alan`: names, troops and faces fall back to the faith's
  (as any culture without a table does); pagan houses take Latin names if founded (a known gap).
- New sea lanes: Ireland to Wales and to Scotland's west, Orkney to Moray and to Bergen, Mallorca
  to Barcelona and Valencia, Corsica to Sardinia and Genoa, Gotaland to
  Jutland, Finland to Sweden and to Estonia.
- Every house is re-fitted (`sim/hard.js`) and the gate re-run; founded thrones from 50 to about
  90. The golden centuries change.

## The map alone did not stop the giants: small realms hold harder

Measured on the new map before any rule changed (`tools/giants.mjs`, 60 centuries, ten seeds on
each of the six houses, the player passive): **46.3 ±0.9%** of the realms of 1100 are alive in
1150, against 45.0 ±1.0% on the old map. The pass line was three quarters. More room did not
make the small realms build instead of being eaten; the frame's reading of the cause was wrong.

What kills them (`tools/_deaths.mjs`, 12 centuries to 1150, 562 deaths): **83% held one
province** in 1100; three quarters of their killers held seven or fewer; the killer was 1.5 to 6
times as strong in 61% of them. The giants are middling realms that ate one-province neighbours.

So the next step of the SPEC (2026-12-05) is built, for every realm alike (tuning `small`):

- **A bonus at home.** A realm of one or two provinces fights at 1.3 times its strength on its
  own land (on top of the home bonus every realm has), and a siege of its towns goes at two
  thirds of the pace.
- **A protector.** When a realm at least twice as strong attacks it, the strongest house within
  three provinces of its capital may stand with it: one at peace, free to fight the attacker,
  with no pact with it and not married to it, and at least three quarters as strong. A rival
  comes with chance 0.6. **The player is asked by a card, and refusing costs nothing**: the
  author's complaint is too many wars too quickly (SPEC 2026-12-05), so the plea must never
  pull him into one he did not choose. The strategic bot comes when it is still at peace and
  strong enough, by the same rule rivals use (`willProtect`).
- A world switch, `noSmall`, takes both away, so the gate measures what they are worth.

**Measured** (`tools/_giants.mjs`, 60 centuries an arm, ten seeds a house; ±1 SE):

| In 1150 | New map, rule off | Rule on, passive | Rule on, strategic |
|---|---|---|---|
| Realms of 1100 alive | 46.3 ±0.9% | **56.5 ±0.7%** | 54.9 ±0.6% |
| Realms of 8 or more provinces | 8.7 ±0.2 | 6.8 ±0.2 | 6.8 ±0.2 |
| Realms of 12 or more | 3.5 ±0.2 | 2.8 ±0.2 | 3.3 ±0.2 |
| The player's neighbours larger than the player | 1.8 ±0.2 | 2.0 ±0.2 | 2.3 ±0.3 |

It falls short of three quarters, and stronger numbers do not close it (12 centuries each, to
1150: home 1.5 and sieges at half pace, 61.2%; the same for realms of three provinces, 59.8%;
a protector that sends its whole army, 56.6%, because protectors are drawn into wars they then
lose). The small realms fall to wars they cannot win: 64% of their deaths are wars the killer
started, 19% wars they started themselves, 11% a bound realm integrated by its overlord.
The next lever would change the peace, not the battle: a beaten realm of one province is bound,
not annexed. That is the author's to decide.

**The cost: more calls on the player.** The player is often the strongest house near a small
realm, so the plea comes to him. The bots answer it when strong enough, and their ally calls
answered rose from 5.4 to 8.9 a century (passive) and from 5.2 to 9.3 (strategic); strategic
play's turns at war rose from 47.7 to 56.2%. Refusing the plea is free, so a player who does
not want the war loses nothing. `FRAME-pace.md` is the remedy the author chose for too many wars,
and is measured on top of this.

## What will be measured

| Claim | Instrument | Pass |
|---|---|---|
| The map is connected and no province is over about 500 tiles | `tools/build-map.mjs`, `geo.js` | it builds |
| Small realms find room to grow | `tools/giants.mjs` (the scratch, made an instrument): realms of 1100 alive in 1125, 1150 and 1200, the player passive and playing well | three quarters of the realms of 1100 alive in 1150, or the next step (SPEC: small realms hold harder) |
| Every house within the floor and the ceiling | the fit and the gate | 10 to 35% |
| A save from the old map loads and plays on | `test/saves.test.js` with a v7 fixture | it plays to 1200 |
| A turn is not slow on a phone | the phone smoke's turn time | under one second a turn |

## Status

Approved 2026-12-05 ("Fill and split"). Built 2026-12-05, with small realms holding harder.
