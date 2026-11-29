# Frame: art direction, portraits first (proposal, not approved)

The author (2026-11-29): "How can we better set up the portraits and art to reflect the
era (remember eventually this game will have multiple era campaigns. How do we improve
the art to be a much better level? Maybe a high def pixel code generator? With a few
options to choose from? Or a few body choices like a selection of hair, clothes, beard,
etc, like Crusader Kings 2"

## 1. What is there now, and its ceiling

`src/ui/portrait.js` draws a bust from about a dozen shapes. It is consistent and costs
nothing, but every face is the same face with a different beard, and it cannot get much
better: smooth vector faces drawn by rule look either plain or uncanny.

## 2. The options

| | How | Quality | Era packs | Cost and risk |
|---|---|---|---|---|
| A. Better vectors | more shapes in the current style | a little better; same ceiling | clothes swap easily | cheap; still looks generated |
| **B. Layered HD pixel art** | a portrait is a stack of parts (head, eyes, nose, mouth, hair, beard, clothes, headwear, frame), each a hand-placed pixel sprite in a palette; parts chosen by "genes" | a deliberate, crafted look that holds up on a phone; Crusader Kings 2's method in a pixel style | **yes**: faces are shared, clothes, headwear and frames come in a pack per era | medium: a few hundred small sprites, written and reviewed here, no outside artist |
| C. Commissioned painted parts | an artist paints the same layers as B | the best | yes, at a cost per pack | money and a dependency per era |
| D. Generated images (AI) | an image per person | high but inconsistent | poor: faces drift between portraits of one person | file size offline, licensing, no family likeness |

## 3. Recommendation: B, built so C can replace it later

**A layered portrait made of parts, in high-definition pixel art** (about 96 × 120
pixels, drawn at whole-number scale so every pixel is crisp), in the palette of the
manuscript the screens already use.

- **Genes, so families look like families.** Each person carries a short genome: head
  shape, jaw, eyes, brows, nose, mouth, ears, skin, hair colour. A child takes each from
  one parent, with a small chance of a new one. A grandson can have his grandfather's
  nose. Culture sets what a founder of that people is drawn from; marriage mixes them.
- **Age is drawn, not just stated:** a child's proportions, a young adult, then lines,
  grey and white with the years.
- **Rank, faith and culture set the clothes:** a Byzantine emperor's stemma and loros, a
  Norman count's mantle and coronet, a Seljuk sultan's turban and kaftan, a Fatimid
  caliph's white, a bishop's mitre, a queen's veil and crown, a knight of an order in his
  mantle. Women and men each get their own sets, not one set with a beard taken off.
- **Era packs.** Faces and genes are shared by every era. Clothes, headwear, hairstyles,
  frames and palettes come in a pack per era: 1100 (the first), then an ancient pack
  (bronze age and classical), a late medieval pack, a Renaissance pack. A new era
  campaign is a new pack, not a new portrait system.
- **Choices for a house you found**, as the author asked: on the creation screen the
  founder's face is built from a few options per slot (face, eyes, nose, hair, beard,
  colouring, clothes), each shown as you pick, with "another" to draw again.
- **The same art direction beyond portraits:** event and matter cards get a small
  illuminated scene in the same pixel style (a court, a siege, a ship, a church); icons
  are redrawn to match; the map keeps its manuscript look with drawn hills, forests and
  deserts in the same palette.

**Why not C now:** B gives a real step up with no outside dependency, and its layers
are the same layers an artist would paint. If the game goes to a wider audience, C
replaces the sprites one pack at a time without touching the code.

## 4. How quality is held

- A **contact sheet** (game-building's tool): 64 portraits across cultures, ages, sexes
  and ranks on one page, looked at at phone size after every change to a part.
- **An art gate, like the writing gate:** the author approves a style sheet (one family
  of three generations, a Byzantine, a Norman, a Seljuk and a Fatimid court) before the
  parts are multiplied to the full set.
- **Historical dress is checked** like any other claim (`HISTORY.md`): what a Byzantine
  emperor wore in 1100, what a Seljuk sultan wore, sources beside each part.

## 5. Order of building, if approved

1. Two style samples side by side (B and a refined A) for the author to choose from.
2. The chosen style's parts for 1100: about 6 heads, 8 eyes, 8 noses, 6 mouths, 12 hair,
   8 beards, 16 headwear, 16 clothes, 4 frames. Genes and inheritance in the engine
   (saved), the creation screen's choices.
3. Matter and card scenes; icons; the map's terrain.

## 6. Questions for the author (the default if unanswered)

1. Layered HD pixel art with genes and era packs (B)? *(Default: yes, after choosing
   between two style samples.)*
2. Does the art gate come before the council and the other systems, or alongside them?
   *(Default: alongside: style samples first, the full part set after battle orders.)*
