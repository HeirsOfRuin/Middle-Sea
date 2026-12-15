# Frame: a PC game, not a phone app (approved 2026-12-15)

The author, 2026-12-03: "How would you take this game and make it a higher end Pc game?
Not a phone app"

The author, 2026-12-15, asked whether "higher end" meant presentation or depth: "Both. It
means taking it to the next level beyond what the phone games can accomplish and try to
rival things like CK3, knights of honour 2, and total war (without the art budget)"

**Approved**, the author, 2026-12-15: "The PC plan is approved. Yes to battles you fight
by hand, with your proposed cap of about 15 points over auto-resolve. Go with the defaults
on the five questions in section 9. Treat the desktop app and the phone app as two separate
games: nothing in the PC work should change or break the phone version. It also must not
interfere with what the 4x and Middle Sea sessions are working on. Don't change code
they're changing, and don't build until the Middle Sea 24-hour test has finished."

The phone game keeps decision (4), "phone first", and every other SPEC decision. The PC
game starts from them and departs where this frame says.

## 0. Two separate games

The phone game must never be changed or broken by the PC work. The PC work will change
the rules: fought battles, characters, more provinces. Two games sharing one engine
cannot both hold that. So:

- **The PC game is a fork in its own repository.** It is taken from Middle Sea's default
  branch once the whole gate (the "24-hour test", 68,800 runs) has finished and been
  merged, so it starts from a measured engine.
- **Nothing flows back.** The PC work never pushes to the Middle Sea repository. The
  phone game, its sessions and its gate carry on as if the PC game did not exist.
- **Fixes can flow forward, on purpose.** The fork keeps Middle Sea's history, so a phone
  fix or balance change can be merged into the PC game when it is wanted. It is never
  merged automatically, and never without the PC gate run on it.
- **The PC game has its own contracts:**
  - its own golden set, gate and win targets, measured on its own rules;
  - its own save key: never `middlesea.save`, which is the phone game's contract;
  - its own store page. No save moves between the two games.
- **Until the fork exists, nothing is built.** Only this frame changes. It is the only
  file the PC work has touched in Middle Sea, and no other session edits it.

## 1. The problem with what exists

The game was built to fit a 390-pixel phone screen, and that limit shows in every layer
except the rules:

| Layer | Now | What limits it |
|---|---|---|
| Rules (`src/engine/`) | 24 modules, deterministic, measured: about 26,000 runs a gate, a golden set, the verbs test | Nothing. This is the asset. |
| Map | 223 × 191 tiles (0.3° × 0.22°), flat tints on one canvas, 122 provinces, 60 realms | One tile is about 25 km. It looks like a board game on a 27-inch screen. |
| Screens | DOM cards, one at a time, tap to open | A phone shows one thing at a time. A PC player expects to see the map, the realm and the selection all at once. |
| Battles | Four plans in a circle, then one roll of strength, generals, ground and luck, reported in a line | Total War and Knights of Honor 2 let you fight the battle. We report it. |
| Characters | Rulers, heirs, a council, marriages, layered pixel portraits (FRAME-art B) | CK3's draw is the people: traits, friendships, rivalries, plots. Ours are mostly a stat line. |
| Sound | None | A high-end game is half heard. |

**The rules need no rework to be a PC game.** The rules never read the generated map
(`geo.js` takes neighbours from `era1100.js`), and the screens only read `view()` and
send to `advance()`. So the map and every screen can be rebuilt without changing one
end state. The golden set proves that on every commit.

## 2. The design rule

**Rival those games where we can win without an art budget: decisions, characters and
a map that reads like a manuscript. Never try to match their 3D.** Every new system is
still one rule for the player and every rival, and still measured by the gate.

What "rival" means for each game:

| Game | What players come for | Ours, at the end of this frame |
|---|---|---|
| CK3 | People: traits, relationships, plots, a dynasty across generations | Authority and succession already beat CK3's for tension. Add traits that move numbers, friends and rivals, a few kinds of plot, and written matters |
| Knights of Honor 2 | A readable kingdom map; knights as governors, marshals and merchants; battles you can fight or auto-resolve | The council is our knights. Armies already march on the map. Add battles you can fight |
| Total War | Fighting the battle yourself: deployment, flanks, the reserve, morale breaking | Battles fought top-down on a drawn field, with blocks of men, not 3D soldiers. The decisions are Total War's; the art is a wargame map's |

## 3. Options

### 3a. Technology

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| **A. Same JavaScript, in a desktop app (Electron), with a GPU-drawn map (WebGL, through PixiJS)** | The rules don't change. The screens are rebuilt for a desktop. Shipped on Steam through `steamworks.js` (achievements, cloud saves) | Least. One language, one model; every test and the gate carry over | **Yes** |
| B. Port to Godot or Unity | Rules rewritten in GDScript or C# | Rewrites 24 measured modules. Two models drift apart (The Company's lesson, CLAUDE.md), and every gate number must be proved again | No |
| C. Godot front end, JS rules run as a hidden helper process | Godot draws; the rules run in Node and talk over `view()` / `advance()` | Two languages and two toolchains to package. Its only gain is 3D, which we have no art budget for | No, unless the 2D map hits a wall |
| D. Tauri instead of Electron | Smaller download (it uses the system's own browser engine) | On Linux and Steam Deck that engine is WebKitGTK, whose WebGL is slower and less consistent; the Steam overlay is less reliable | No. Electron's bigger download is worth one browser on every machine |

The PC game keeps a web build of itself for playtests from a chat; it is the same code
the desktop app wraps. The phone game is Middle Sea's repository, unchanged (§0).

### 3b. Battles

The SPEC's decision (3) of 2026-11-28 says "a battle is three or four orders on one
resolver, with no tactical grid." Naming Total War asks for more than that. **Changing it
needs the author's word, and this is the question it turns on.**

| Option | What it does | Cost | Recommendation |
|---|---|---|---|
| B1. Keep the plans (as built) | Four plans in a circle, one roll | None | Not enough for "rival Total War" |
| B2. Plans plus deployment | Before the roll: which regiments hold the centre, which the wings, what stays in reserve, when to commit it. Still a single result | Small. Fits decision (3) as written | A step on the way, not the end |
| **B3. Fought battles: top-down, real time with pause, optional** | A field drawn from the province's ground (hills, river, woods). Each regiment is a block of men with strength, morale and fatigue. Orders: move, hold, charge, loose, fall back; flanks and rear hit harder; a broken block can start a rout. The ruler or marshal is on the field and can die (already a rule). **Auto-resolve is always offered** and is the existing resolver | Large: a battle simulator, an AI to fight it, and a battle screen. The art is blocks, banners and a drawn field | **Yes, built in stages, after B2** |

B3's rules, so it stays fair and measurable:
- **The battle simulator lives in the engine.** Fixed time steps, the seeded random
  numbers, no screen code. Bots can fight a whole battle headless, so the gate can
  measure it.
- **Rivals fighting rivals always auto-resolve**, as the AI-only battles in Total War do.
  Only a battle the player is in can be fought by hand.
- **Skill is bounded, and the bound is measured.** In Total War, a player fighting by
  hand beats auto-resolve so often that auto-resolve stops being a real choice. Here, a
  scripted good commander is fought against the AI on thousands of seeds:
  - at even strength, fighting by hand may raise the win rate by no more than 15 points
    over auto-resolve;
  - at 1 to 2 it wins only on strong ground.

  The bounds are proposed; the author sets them.
- **The four plans stay.** They decide whether a battle is fought at all (a raid avoids
  one, a siege digs in), and a pitched battle or holding ground sets up the field and who
  must attack.
- **The five regiment types already in `army.js`** (heavy, spear, archer, light,
  engineers, with what beats each) become the blocks, under each culture's names. Nothing
  new to invent, only to animate.

### 3c. The map

| Option | What it does | Recommendation |
|---|---|---|
| **A province-ID image read by a shader** (how Paradox draws its maps) | One large image (about 4096 px wide) where each province has its own colour code. A shader colours provinces by map mode, draws soft borders, and lays the manuscript look on top: vellum texture, hatched seas, shaded relief from Natural Earth's public-domain relief image, rivers, towns and castles as drawn glyphs. Zoomed out it is a manuscript map; zoomed in it shows the ground | **Yes**. Built by `tools/build-map.mjs` as now, at higher resolution, never by hand |
| More provinces | 122 is thin for a PC map. Knights of Honor 2 has about 400 across a larger Europe | **Later, as its own measured change.** More provinces changes load, authority and Legacy. That is a rules change with a full gate run, and 200+ provinces of history-checked data to write |

## 4. Worked example: a summer battle on the PC

**Not built: the numbers below are for illustration and have not been run.**

1. Sicily is at war with Byzantium. The player's army, Roger II with 6,000 men (900
   knights, 1,800 serjeants, 1,100 crossbowmen, 2,200 levies), marches on Bari. The map
   draws the road and the odds from `odds()`: 58%.
2. The Byzantine army, 7,500 strong with 600 cataphracts, chooses to hold the ridge
   before the town. The player picks a pitched battle.
3. The card offers **Fight it** or **Auto-resolve (58%)**. The player fights.
4. The field is drawn from Bari's ground: the ridge, the road, the sea on the left. The
   player places the crossbowmen in front, the serjeants behind them and the knights on
   the right wing, and keeps 600 levies back.
5. Under pause, the crossbows loose at the ridge. The cataphracts charge the right and
   are met by the knights. The Byzantine left breaks under the bolts, and its rout
   carries a second block with it. The player commits the reserve. Roger is wounded, not
   killed.
6. The result goes back to the engine as the same kind of result auto-resolve gives:
   men lost on each side, who holds the field, the general's fate. From there the war
   score, the siege and the chronicle run on unchanged.

## 5. The screens on a desktop

- **The map fills the screen.**
  - The top bar: date, gold, men, research, and **the grip**. Hovering the grip shows
    its full working (DESIGN §6), with no tap needed.
  - The left: the realm's panels (court, council, war, learning, diplomacy, dynasty).
  - The right: whatever is selected.
  - The bottom: the matters tray and an outliner of armies, wars and sieges.
- **Tooltips inside tooltips**, as in CK3:
  - every term in a tooltip can be hovered for its own;
  - holding still or middle-clicking pins it;
  - every number in one comes from `view()`.
- **Ledgers:** sortable tables of every realm, province, army and character.
- **Mouse and keys:** wheel zoom and edge-pan, right-click to march, a key for each map
  mode, space to end the turn.
- **1920 × 1080 and up, with UI scaling.** The smallest supported screen is a 1366 × 768
  laptop.

The phone smoke test (390 × 844) becomes a desktop smoke at 1920 × 1080 and
1366 × 768, with the same checks: no overflow, no raw tokens, a reload keeps the save.

## 6. What it must not do

- **No rule changed for the screen.** Each step that only changes presentation leaves
  the golden set unchanged.
- **No 3D**, and no art that needs a hired studio to keep up.
- **No real-time campaign map.** CK3 and Knights of Honor 2 run in real time with pause;
  this game stays turn-based, as Total War's campaign is. Half-year turns, every
  decision measured, and the one-rule-for-all test depend on it.
- **No system a player can ignore.** A trait, a plot or a battle order that changes no
  end state is decoration, and `gate:check` catches it.

## 7. Order of work

| Step | Builds | Exit |
|---|---|---|
| P0. The fork | The PC repository, forked from Middle Sea's default branch after the whole gate. Its own name, save key and CLAUDE.md | Its golden set matches Middle Sea's at the fork point |
| P1. Desktop shell | Electron. The existing screens at 1080p with mouse and keys. The desktop smoke | Plays a century on a PC; the golden set unchanged |
| P2. The map | Province-ID image, shader, relief, rivers, manuscript glyphs, map modes. Still 122 provinces | The author's verdict on the look; the golden set unchanged |
| P3. Desktop screens | Tooltips inside tooltips, ledgers, the outliner, the grip on hover | The author can find every number's working without a guide |
| P4. Battles, B2 then B3 | Deployment and the reserve on the resolver, then the battle simulator in the engine with its AI and the gate arm, then the battle screen | The skill bound holds; the author fights a battle and wants to fight another |
| P5. Characters | Traits, friends and rivals, a few kinds of plot, the written matters deck (Phase 4's). Its own frame | Every trait and plot changes the end state on some seeds |
| P6. More provinces | About 300, with history checked into `HISTORY.md`. Its own frame and a full gate | The author's rule, the core and the win targets hold, re-measured |
| P7. Sound and release | Music (licensed or commissioned), sound, store art, a Steam page, a free demo of Sicily's tutorial | The release checklist from `game-building` |

P1 to P3 change no rule. P4 to P6 each change the rules, and each carries its gate
numbers in its commit, as CLAUDE.md requires.

## 8. Costs the author should know

- **Money:**
  - Steam's fee: US$100 per game;
  - music, licensed or commissioned;
  - possibly a painter for portrait parts later (FRAME-art option C, which B was built
    to allow).

  Everything else is built here.
- **Time:** P1 is about two sessions, and P2 and P3 a few each. P4's B3 is the biggest
  single piece in the project so far.
- **Competition:** these games are Paradox's and Creative Assembly's market. Our edge is
  a short, dramatic century in which authority and succession decide everything, and
  history that is checked. It is not size.

## 9. Questions for the author (answered 2026-12-15: every default taken)

1. **Fought battles (3b, B3), replacing decision (3)'s "no tactical grid"?** *(Default:
   yes, optional, with auto-resolve always offered and skill bounded as in 3b.)*
2. **The skill bound:** fighting by hand worth at most 15 points over auto-resolve at
   even strength? *(Default: yes.)*
3. **Electron and Steam (3a, A)?** *(Default: yes.)*
4. **The phone:** drop it as a target, keeping the web build for playtests? *(Default:
   yes.)* As approved, this applies to the PC game only. The phone game is its own game
   (§0).
5. **More provinces (P6), about 300?** *(Default: yes, after P4, in its own frame.)*

## Status

**Approved 2026-12-15. Nothing built.** Waiting on Middle Sea's whole gate. It runs on the
default branch once the round-24 refit is committed and merged. That was planned for
2026-12-15 afternoon (UTC), so the gate ends about a day after it starts.

Before P0 the author decides where the fork lives: a new private repository. Figures in
§1 (122 provinces, 60 realms, six houses) are from commit `682517b`. Middle Sea has moved
since (eight houses, levels, eras), so P0 restates them from the fork point.
