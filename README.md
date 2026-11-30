# Lullock · the moon garden

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Luecria/lullock-bedtime-puzzle/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Luecria/lullock-bedtime-puzzle/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A little less awake. Lullock is one slow rotating puzzle for the end of the day. In this original Moon Garden, three concentric rings carry leaves and small stems. Turn each stem toward the little moon above the flower, release it, and let it settle. The garden gradually dims and quiets, then offers two slow breaths. There is no score, no timer, no fail state, and no fast action.

A session opens in a readable indigo night. As each ring settles, it locks with a soft glow and the scene grows dimmer. Once all three rest, a circle grows for a four-second inhale and shrinks for a six-second exhale. After two breaths it leaves “rest now — good night.” You can also choose **Rest now** at any point and go straight to breathing.

- **Mouse:** click a ring to select it; drag around the centre to turn it. Release near the moon and let it rest.
- **Arrows:** left/right turn slowly; up/down choose an unsettled ring.
- **H:** gently guide the selected ring into place, also available as **Help this ring settle**.
- **Enter / Space:** begin quietly.
- **M:** mute. Sound starts off; only the **Sound off** button enables it.
- **R:** begin the session again.
- **Less motion:** hold the breathing circle still and keep the words as the cue. The system reduced-motion preference is respected.

Three petal rings, soft settle chimes, gradual dimming, a low synthesized hum, and a faint breathing tone make up the whole experience. The sound fades with the light. All art is drawn in canvas code and all sound is synthesized locally with WebAudio. There are no libraries, network assets, or external fonts. The session pauses when the tab is hidden. Only a private count of completed sessions is stored locally, when storage is available; it is never displayed as a score.

Run any static server. With Node 22.18 or later:

```sh
node serve.ts
```

Open http://localhost:8080 in desktop Chrome. Alternatively, run `python3 -m http.server` in the repository root and open http://localhost:8000/game/index.html. No installation or build is needed.

`?seed=19` fixes the star arrangement. The three queries in `shots.json` stage the opening puzzle, the dimmer garden with two rings settled, and the closing breathing cue. Staged scenes are silent and frozen; `window.__shotReady` marks their second completed paint.

To assemble the competition output with the canonical vendored dossier builder:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/lullock-out node main.ts
```

The program copies `game/` and `screenshots/`, enforces the kit's dossier caps, and reports actionable packaging refusals.

Made by Luecria. Licensed under the MIT license; see LICENSE. Copyright (c) 2026 Luecria.

Referral: https://make.fun/r/t2m0zqpw
