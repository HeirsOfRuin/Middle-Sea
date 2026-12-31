# Borrowed Crowns — itch.io page kit

Everything needed to put the game on itch.io, and the things that are a
decision rather than a task. DRAFT, 2026-12-31: prepared, not uploaded. The author: "I won't launch yet".
Every count in the copy is read out of the build, not from memory.

## Files

| File | What it is | Built by |
|---|---|---|
| `release/borrowed-crowns-web.zip` | The game, played on the page (index.html at the zip root, no service worker) | `node tools/build-itch.mjs` |
| `release/borrowed-crowns.html` | The game as one file: a download that opens in any browser (not Safari) | the bundler, then `build-itch.mjs --single` |
| `release/borrowed-crowns-itch-kit.zip` | All of the above, the page text and images, and START-HERE.txt | `node tools/make-itch-kit.mjs` |

## Upload settings

| Field | Value |
|---|---|
| Kind of project | HTML |
| Upload 1 (played on the page) | `borrowed-crowns-web.zip`, tick "This file will be played in the browser" |
| Upload 2 (download) | `borrowed-crowns.html`, Windows, macOS and Linux ticked |
| Embed | **390 x 844** (measured; the table is below) |
| Mobile friendly | On, orientation portrait |
| Fullscreen button | On |
| Automatically start on page load | Off (a title screen is the start) |
| Classification | Games |
| Release status | In development (1347 is still being balanced) |
| Pricing | No payments (the author's to change) |
| Genre | Strategy |
| Tags | historical, medieval, grand-strategy, turn-based, singleplayer, dynasty, management, mobile, tactical |
| Cover | `cover-630x500.png` (check `cover-preview-315x250.png`: that is how browse listings show it) |
| Screenshots | 3–5: the loop, the tactics, a consequence; no two alike |
| Links | The installable copy: https://heirsofruin.github.io/middle-sea/ |
| Community | Comments on, so players can post save codes with bug reports |

Embed measurement (`node tools/embed-measure.mjs`):

```
embed      game width  chrome  content  overflow  wasted
360 x 640         360     223      417         0       0
390 x 844         390     205      639         0       0
480 x 820         480     205      615         0       0
600 x 800         600     187      613         0       0
800 x 820         600     187      633         0     200
960 x 760         600     187      573         0     360
```

## AI disclosure

itch asks whether the project uses generative AI, and for which parts. Say
plainly what was generated and what was yours. Tick the boxes that apply (Text,
Graphics, Code, Sound). Suggested wording, to adjust to your own:

> Made with AI assistance. I designed the game, its systems and its world, and
> directed, edited and play-tested it; the code, the text and the drawn art were
> generated with an AI model to that design.

## Short description (the one-line field, under ~120 characters)

> Rule a medieval house for a century: marry, trade, fight, and hold it together when the ruler dies.

## Known constraints (say them on the page)

- Saves live in this browser. If a browser blocks site data in embedded frames,
  open the game fullscreen or use the save code (Menu).
- Saves on itch and in the installed copy are separate; the save code moves a game.
- It is meant to be hard: the game's own test player, playing sensibly at standard difficulty,
  wins about one century in seven (KILLGATE R42: 14.2 ±0.9% in 1100, 15.3 ±0.9% in 1347; 1,600
  runs an era). Start with the tutorial, Sicily in 1100.
- It fetches nothing from the network; the fonts are in the build.
- The installed copy's address needs GitHub Pages turned on by the author; until then leave the link out.

## Before going public

- [ ] `npm run check` green on the commit being released
- [ ] `node tools/pre-public.mjs --zip=release/borrowed-crowns-web.zip` clean (the zip in an itch-style frame, storage blocked and allowed; copy checks)
- [ ] `node tools/update-check.mjs` clean (a new deploy reaches someone who already has the app)
- [ ] Every number in the description confirmed against the build (pre-public lists them)
- [ ] Tutorial and help re-read against the build
- [ ] Cover checked at 315 x 250; shots looked at on the press sheet
- [ ] Played the uploaded draft yourself, in a private window and on a phone: start, a few turns, copy a save code, reload, load it
- [ ] Then Public

## After publishing

Watch the comments the first week; ask for a save code with every bug report.
Each fix: rebuild, `build-itch.mjs`, upload over the old file (the page stays);
a devlog for anything players would notice (`devlog.md`).
