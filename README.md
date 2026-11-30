[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Luecria/lullock-bedtime-puzzle/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Luecria/lullock-bedtime-puzzle/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock · the moon garden

A little less awake. Turn the three rings of one flower until their stems point toward the moon. Release each aligned ring and let it settle. The original canvas garden gradually darkens, its optional synthesized harmonics quiet down, and two slow breaths close the session. There is no score, visible clock, failure or fast action.

Run `node serve.ts`, then open **http://localhost:8080** in desktop Chrome. No install, build, network assets or account is needed. Everything the browser loads lives in `game/`.

Drag a ring, or use **↑ / ↓** to choose and **← / →** to turn. **H** or **Help this ring settle** offers slow assistance. **Rest now** closes with breathing whenever you wish. Sound starts off; enable it explicitly. **Less motion** keeps the breathing circle still, with text cues; the OS reduced-motion preference is respected. Leaving the tab pauses the session and fades sound.

The eight modules separate configuration, stable decoration, input, puzzle simulation, canvas rendering, audio, screenshot staging and the main loop. Screenshot queries in `shots.json` reach opening, dimmed and breathing scenes through the actual rules. `window.__shotReady` signals their finished render.

On Node 22.18 or later, package locally with:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/lullock-out node main.ts
```

The starter's unchanged `vendor/makefun-game.ts` builds the canonical dossier from the game and three real browser screenshots. `main.ts` retains its cap checks and actionable refusal reports. Before packaging, capture the three URLs listed in `shots.json` at 1280 × 800 after `window.__shotReady` is true, saving each unedited browser screenshot in `screenshots/` under its listed name (JPEG, at most 256 KiB each).

Local verification: all eight JavaScript modules pass `node --check`; simulation checks cover ring settling, screenshot states and the closing breath sequence. The available local runtime is Node 24.22.1.

MIT licensed, copyright 2026 Luecria.

Referral: https://make.fun/r/t2m0zqpw — code `t2m0zqpw`.
