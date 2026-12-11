[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/hannya1/mountain-calls-01/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/hannya1/mountain-calls-01/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

# When the Mountain Calls

An original, offline desktop-browser ASCII roguelike. Nine connected regions. One true clue. An ascent that becomes a different descent.

A number seeds the map, gear, quest and every tactical roll. `seed % 3` selects Recover the Relic, Break the Curse, or Drive Out the Beast. A waystone tells the truth about the generated target in Regions 7–9. Read it with E or walk over it.

Lantern light protects against the Hollow and reveals the relic. A Warm Cloak stops blizzard damage, Rope crosses chasms, a Ward Charm breaks the shrine, and a Sword wounds the Beast. Iron Picks crack golems and return-path rubble. Wolves fear torches; crows steal food. Ordinary adjacent encounters offer fighting, food lures and a 60% sneak attempt. All three have actual costs or consequences.

Completing the objective seals three gates in an avalanche, opens a shortcut, brings four fresh enemies and lays slowing fog across two regions. You must return to the trailhead `<`. Death ends the expedition. R starts a new seed after either outcome. Nothing is saved to browser storage.

## Controls

| Key | Action |
| --- | --- |
| Arrows / WASD | One movement action per keypress |
| Enter | Start / confirm; type seed digits on the title first |
| G | Pick up gear, food or relic; activate shrine |
| E | Examine an adjacent waystone / region |
| 1 / 2 / 3 | Fight / lure / sneak in an encounter |
| T | Throw a ration to lure an adjacent enemy |
| Q | Eat one ration, heal 5 HP |
| Space | Wait one turn |
| H | Full legend, weaknesses and goal |
| P / Escape | Pause / resume |
| R | New random mountain after win or death |

## Run locally

No dependencies, build step, or network access needed. Use Node 22 or later:

```sh
node serve.ts
```

Open http://localhost:8080. `?seed=7` fixes an expedition; `?shot=start&seed=7`, `?shot=play&seed=7`, `?shot=return&seed=7`, and `?shot=end&seed=7` run deterministic real-rule expeditions to the four captured scenes. `window.__shotReady` becomes true after two renders.

```sh
mkdir -p /tmp/mc-out
MAKEFUN_OUTPUT_DIR=/tmp/mc-out node main.ts
```

The entry point copies static `game/` and the four images to the output directory and writes the unmodified vendor library's dossier. `shots.json` records the four PNG names and their scene queries.

Screenshots are real renders of the game's own code, taken with headless Chrome via `node capture.mjs` using `?shot=start/play/return/end` and seed 7; no external art — all glyphs drawn in code. The four existing captures were made outside the session 1 sandbox and visually inspected by the user:

| File | Bytes | Dimensions | Query |
| --- | ---: | --- | --- |
| `screenshots/1-cover.png` | 96,250 | 1280×800 | `?shot=start&seed=7` |
| `screenshots/2-play.png` | 167,114 | 1280×800 | `?shot=play&seed=7` |
| `screenshots/3-return.png` | 170,274 | 1280×800 | `?shot=return&seed=7` |
| `screenshots/4-end.png` | 70,481 | 1280×800 | `?shot=end&seed=7` |

Run `node capture.mjs` in an environment that permits a local HTTP listener and headless Chrome. It captures the four PNG files, checks scene readiness and image limits, then builds the dossier. Set `CHROME_BIN` to override the browser path. The revision re-capture was run outside the sandbox after the two `render.js` wording edits (exit 0) and the revised title and return captures were visually inspected: the title now reads "Find the shrine. End it." and the return HUD reads "[COMPLETE — RETURN TO THE TRAILHEAD]". See `VERIFICATION.md` for the current checks.

## Source map

- `config.js`: vocabulary, palette, region / gear / enemy tables.
- `random.js`: seeded Mulberry32 stream.
- `world.js`: map generation, connectivity assertion, turns, hazards, combat and the return change. No browser or drawing.
- `input.js`: one-shot keyboard action queue.
- `render.js`: fixed 1280×720 canvas presentation, scaled to the window.
- `shots.js`: route planning and real-rule screenshot expeditions; usable without a browser.
- `main.js`: boot, title seed input, screens and animation loop.

Original game code and glyph art; MIT license. Kit LICENSE, development server and dossier vendor copied as supplied. No external art, libraries, fonts, audio, storage, service worker or network fetch.
