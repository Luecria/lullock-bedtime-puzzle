# Lullock · the moon garden

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Luecria/lullock-bedtime-puzzle/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Luecria/lullock-bedtime-puzzle/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

One slow rotating puzzle for the end of the day. Turn three leafy rings until their little stems point toward the moon, then release them. Each ring rests for a moment before settling. The garden gradually dims and quiets, ending with a breathing cue. There is no score, no timer and no fail state.

A session goes from a bright night garden → rings settling → a dimmer, quieter garden → two slow breaths → rest. The breaths take four seconds in and six seconds out. You can choose **Rest now** at any point and go directly to the breathing cue. At the end, close the garden or begin again.

- Mouse: click a ring to select it, then drag around the centre to turn it. Release near the moon and let it settle.
- Left / Right: turn the selected ring gently. Up / Down: choose another unsettled ring.
- H or **Help this ring settle**: slowly guide the selected stem toward the moon.
- Enter / Space or **Begin quietly**: begin.
- M or the sound button: toggle sound. Sound starts off and requires explicit activation.
- R: restart. **Less motion** holds the background motes still; the garden also respects your system's reduced motion preference.

The three concentric rings, petal leaves, moon, stars and garden contours are drawn in canvas code. A quiet WebAudio sine hum fades with the gradual dimming; each settled ring has a gentle synthesized chime. After the third ring settles, a soft circle grows and shrinks for two breaths, then offers a good night. A guarded local storage value records sessions completed privately and is never displayed as a score. The game pauses when its tab is hidden.

Run with any static server, without installation or a build step. With Node 22 supporting native TypeScript stripping, run `node serve.ts`, then open http://localhost:8080. Alternatively, run `python3 -m http.server` in the repository root and open http://localhost:8000/game/index.html. The game uses no network assets or libraries.

For deterministic scenes, use `?shot=start&seed=19`, `?shot=play&seed=19` or `?shot=end&seed=19`. These scenes stay still and silent. `shots.json` names the three capture views. To build the competition dossier, run `MAKEFUN_OUTPUT_DIR=/tmp/lullock-out node main.ts`.

Made for [make.fun](https://make.fun/r/t2m0zqpw). Original game concept, artwork and synthesized sounds, written for this entry. Released under the MIT license; see LICENSE.
