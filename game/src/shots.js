// Frozen, deterministic poses of the same garden. No audio or simulation loop is needed.
import { DIM_PER_RING } from './config.js';

export function stageShot(name, world) {
  world.reset();
  world.begin();
  const s = world.state;
  if (name === 'play') {
    s.settled = [true, true, false]; s.angles = [0, 0, 0.35]; s.selected = 2;
    s.elapsed = 42; s.dim = DIM_PER_RING * 2; s.glow = [0.28, 0.55, 0];
    s.guiding = false; s.dwell = 0; s.velocity = 0;
  } else if (name === 'end') {
    s.settled = [true, true, true]; s.angles = [0, 0, 0]; s.glow = [0, 0, 0];
    s.elapsed = 70; s.dim = 0.76; s.phase = 'breathing'; s.breath = 6;
    s.guiding = false; s.dwell = 0; s.velocity = 0;
  }
}
