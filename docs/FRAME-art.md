# Frame: art direction, portraits first (B approved 2026-11-30; the icon style chosen 2026-11-30)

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

## 7. As built (2026-11-30), and what waits on the author

The author approved B on 2026-11-30: "I agree, high res pixle is good. Make sure they look
good, not comedic or poor quality in any way."

- **Renderer** `src/ui/pixel.js`: a 72 × 90 grid (smaller than §3's 96 × 120: at phone size
  the larger grid read no better and its faces looked thinner), shown at whole-number
  scale. Every part is shaded as a solid lit from the upper left, four tones a material,
  dithered only where one tone gives way to the next (full dithering read as noise on the
  first sheet). A dark outline closes each silhouette.
- **Dress for 1100** by faith, culture, sex, age and rank: the Greek stemma with pendants,
  an open crown with fleurons, a turban in wrapped bands, a veil and wimple, a mail coif
  for a knight of an order, a robe with a trim in the house's colour.
- **Genes** `src/engine/genes.js`: seven proportions and five colourings, drawn from their
  own random streams so they move no rule. A child takes each from one parent, with an
  8% chance of its own. Saved with the ruler, spouse, children and heirs.
- **The founder's choices**: on the creation screen, skin, hair colour, hair cut, eyes and
  (for a lord) beard, each stepped through the colours that culture's people have;
  "Another face" draws the proportions again. A lady's hair is under her veil and is
  said to be: her children take it.
- **Faults found on the contact sheet and fixed:** dithering everywhere (noise); faces too
  small in the frame; flat hair; a girl's long hair drawn over her chin; a hairline so low
  on some men that hair hid the brows; a beard whose top was one straight line across the
  cheeks (a mask); white hair the same value as pale skin.

**Waiting on the author (the art gate, §4):** the style sheet sent to the author on 2026-11-30:
a Byzantine, a Norman, a Seljuk and a Fatimid court and one family across two
generations. The full part set (§5.2's counts), card scenes, icons and map terrain wait
on it. The old vector portraits stay as the fallback where no genes are known.

## 8. The people redrawn: three styles on trial (2026-11-30)

The author, on the style sheet of §7: "I like the art type and the colors, but the style of
people I don't like. Give me 3 other examples we could use instead." The pixel art, its palette,
its light and its frames stay; only how people are drawn changes. Three samples, each drawing
the same twelve sitters (four courts, a knight, a girl, one family across two generations), in
`prototypes/portraits/` (`node prototypes/portraits/sheet.mjs` draws the sheet):

1. **Icon**: Romanesque and Byzantine manuscript faces. Long ovals, almond eyes under high arched
   brows, the left brow running into a long narrow nose, olive shadow at the face's edge,
   strokes of white light, locks of hair and beard drawn as lines; a gold ground with a
   roundel in the house colour.
2. **Turned**: three-quarter view, the head a solid turned toward the light, so the far eye
   and cheek foreshorten and the near cheek falls into shade on every face; six tones a skin.
3. **Profile**: the head in profile on a beaded roundel, as on coins and seals; a face is its
   line of brow, nose, lips and chin, drawn from the genes.

All three take the game's genes unchanged, so a family looks like a family in any of them.
**Chosen, 2026-11-30:** the author: "Do the icon ones, but don't make their jaws so pointed, it
looks near comical." The lower face is now fuller than an ellipse (a superellipse below the
cheekbones, narrowing to a broad rounded chin). `src/ui/pixel.js` is the icon style, on an 80 x 100
grid; the turned and profile samples stay in `prototypes/portraits/` as the record. What comes
next, per §5.2: more hair, headwear and dress for each culture, then card scenes and icons.

**Dress by culture (2026-12-02, built).** `dressOf()` in `src/ui/pixel.js` sorts every sitter
into one of seven dresses of 1100, and rank chooses within it:

- **Latin:** men's hair from a crop to the collar (a gene); ladies' long plaits under the veil;
  knights in a conical helmet with a nasal over mail, the order's cross only on Latin knights.
- **Greek:** courtiers wear the chlamys with its tablion and a brooch on the right shoulder; the
  emperor keeps the loros and stemma.
- **Rus:** princes and boyars wear a fur-brimmed cloth cap (pearled seams for the prince) and a
  fur collar.
- **Turkish (Rum, the Cumans):** a peaked cap of red felt with a fur brim (a gem and a plume for
  the sultan), long plaits, a kaftan closed across the chest.
- **Arab:** the turban; a churchman's dark taylasan over it; a knight's turban wound round the
  foot of a pointed helmet.
- **Almoravid:** the men's face veil, the litham; the women unveiled.
- **Other eastern churches:** as Greek, without the court dress.

On the council, the marshal is drawn as a knight. All of it is from memory, unchecked, like the
rest of the history until `docs/HISTORY.md` holds it. Contact sheet: 8 cultures by 7 ranks,
checked at phone scale; three faults were found that way and fixed (a cross on Muslim knights,
plaits under a scholar's shawl, a Turkish cap that read as a helmet). Next: card scenes and icons.
