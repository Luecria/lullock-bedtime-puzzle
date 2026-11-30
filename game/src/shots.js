// Screenshot scenes advance the real puzzle with the same gentle auto-assist the H key gives the player.
export function stageShot(name, world) {
  if (name === 'welcome') return;
  world.begin();
  if (name === 'start') return;
  const settledGoal = name === 'play' ? 2 : 3;
  for (let n = 0; n < 12000; n++) {
    if (world.state.phase === 'puzzle') world.state.guiding = true;
    world.update(1 / 60);
    if (world.state.settled.filter(Boolean).length >= settledGoal) {
      world.state.guiding = false;
      if (name === 'play') {
        const unsettled = world.state.settled.indexOf(false);
        world.state.angles[unsettled] = 0.35;
        world.state.dwell = 0;
      }
      break;
    }
  }
  const seconds = name === 'play' ? 14 : 6;
  for (let n = 0; n < seconds * 60; n++) world.update(1 / 60);
}
