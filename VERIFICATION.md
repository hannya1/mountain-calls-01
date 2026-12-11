# Local verification — 2026-12-10

The game and four deterministic scenes are implemented. Four genuine Chrome screenshots now exist, captured outside the session 1 sandbox via `node capture.mjs` (`?shot=start/play/return/end`, seed 7), according to the supplied capture record. The user visually inspected all four. No external art — all glyphs drawn in code. The revision re-capture was run the same way outside the sandbox after the wording edits and visually inspected; see "Revision re-capture" below.

| Screenshot | Bytes (re-measured during revision) | Dimensions |
| --- | ---: | --- |
| `screenshots/1-cover.png` | 96,250 | 1280×800 |
| `screenshots/2-play.png` | 167,114 | 1280×800 |
| `screenshots/3-return.png` | 170,274 | 1280×800 |
| `screenshots/4-end.png` | 70,481 | 1280×800 |

All four pass the 20–256 KiB gate. These real Chrome renders provide pixel evidence for the earlier code; the mock-DOM test below is not a pixel test.

## Passed

- All seven `game/src/*.js` modules and `capture.mjs` parse with `node --check`.
- Installed Node is v24.22.1; Node 22 remains the target and was not tested. `main.ts` exits **0** and writes `dossier.json` in both `/tmp/mc-out1` and `/tmp/mc-out2`. `cmp` confirms the dossiers are byte-identical. Both have SHA-256 `e0635d1b368d7090061a986ed6df7d760eaca4a554185c5405cc4aa12652817a` (re-measured after the revision re-capture; the pre-revision hash was `09a54e6b58dd2a7d48d664fc008938039720e7dddcb354c697482a910f53ea4e`). These builds include the revised game sources and the re-captured screenshots.
- DOM-free rules test: 160 assertions, including 100 different generated maps with all nine regions connected; every gear item and target reachable; true clue names the actual target; identical seeds reproduce initial state.
- Seeds 7, 8, 9 each performed 300 random legal movement / encounter actions without a simulation error.
- Real-rule scripted victories: seed 7 (Break the Curse), 376 turns, 14 HP, 2 kills; seed 8 (Drive Out the Beast), 383 turns, 12 HP, 2 kills; seed 9 (Recover the Relic), 370 turns, 18 HP, 1 kill.
- Each of seeds 7, 8, 9 also reached permanent death by wolf attack using real turns. Post-death actions do not revive the character or advance turns.
- Return scenes have three avalanche locations (two still sealed after the scripted descent), four new enemies, a new shortcut and fog in two regions.
- Tactical checks: food luring consumes a ration and removes a wolf without a kill; fighting costs HP; sneak outcomes reproduce with the seed; Iron Pick hits a golem for 6; an unroped chasm blocks crossing and costs 4 HP.
- Mock DOM / Canvas interface smoke test imports the actual `main.js` and drives both animation frames for each scene. All four set `window.__shotReady`; play includes the real golem encounter; return includes the change banner; end includes the victory outcome. This is not a browser or pixel rendering test.
- Static game sources contain no network URLs, external assets, browser storage, dynamic code execution or service worker.

## Revision re-capture (done outside the sandbox)

- After the two `render.js` wording edits, `node capture.mjs` was re-run in an environment that permits the port 8901 listener and headless Chrome. It exits **0**: all four scenes report ready, all four PNGs are 1280×800 and within 20–256 KiB, and `main.ts` builds the dossier.
- The revised title and return captures were visually inspected: the title now reads "Find the shrine. End it." and the return HUD reads "[COMPLETE — RETURN TO THE TRAILHEAD]". Updated sizes: 1-cover.png 96,250 bytes, 3-return.png 170,274 bytes (2-play and 4-end unchanged).
- The earlier sandbox limitation (Codex sessions could not bind port 8901 or start Chrome, `listen EPERM`) applied only inside the agent sandbox, not to the capture environment used here.

## Browser verification — done

`node capture.mjs` was re-run from this directory in an environment that permits the listener and Chrome (see "Revision re-capture" above). It served locally on port 8901, captured the four requested `?shot=` scenes as 1280×800 PNGs, checked readiness, dimensions and the 20–256 KiB size range, and invoked `main.ts`. It uses only localhost, never an external network endpoint. Measured sizes and dossier hash in this file are the post-revision values.

No Git commit, GitHub repository, submission, external request or spending was performed.
