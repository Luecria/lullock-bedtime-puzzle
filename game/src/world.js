import { TURN_SPEED, SETTLE_TOLERANCE, BREATH_SECONDS, TAU } from './config.js';
export const wrapAngle = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
export function createWorld() {
  const state = { phase: 'welcome', angles: [.85, -1.35, 2.1], settled: [false, false, false], selected: 0, dwell: 0, elapsed: 0, dim: 0, breath: 0, guiding: false, reduced: false, paused: false };
  function begin() { if (state.phase === 'welcome') state.phase = 'puzzle'; }
  function select(index) {
    if (state.phase !== 'puzzle' || state.settled[index]) return;
    state.selected = index; state.guiding = false; state.dwell = 0;
  }
  function turn(direction, dt) {
    if (state.phase !== 'puzzle' || state.settled[state.selected]) return;
    state.angles[state.selected] = wrapAngle(state.angles[state.selected] + direction * TURN_SPEED * dt);
    state.dwell = 0;
  }
  function rest() {
    if (state.phase === 'puzzle') { state.phase = 'breathing'; state.breath = 0; }
  }
  function update(dt, direction = 0) {
    if (state.paused) return;
    if (state.phase === 'puzzle') {
      state.elapsed += dt;
      const i = state.selected;
      if (direction) { state.guiding = false; turn(direction, dt); }
      else if (state.guiding) {
        const a = state.angles[i];
        state.angles[i] = Math.abs(a) < TURN_SPEED * dt ? 0 : a - Math.sign(a) * TURN_SPEED * dt;
      }
      if (!direction && Math.abs(state.angles[i]) < SETTLE_TOLERANCE) {
        state.dwell += dt;
        state.angles[i] *= Math.exp(-dt * 1.8);
        if (state.dwell > 1.8) {
          state.angles[i] = 0; state.settled[i] = true; state.guiding = false; state.dwell = 0;
          const next = state.settled.indexOf(false);
          if (next < 0) rest(); else state.selected = next;
        }
      } else state.dwell = 0;
    }
    if (state.phase === 'breathing') {
      state.breath += dt;
      if (state.breath >= BREATH_SECONDS) state.phase = 'rest';
    }
    const settled = state.settled.filter(Boolean).length;
    const target = state.phase === 'rest' || state.phase === 'breathing' ? 1 : Math.min(.75, settled * .21 + state.elapsed / 1200);
    state.dim += (target - state.dim) * (1 - Math.exp(-dt / 7));
  }
  return { state, begin, select, turn, rest, update };
}
export function breathingCue(state) {
  const cycle = state.breath % 10;
  return { text: cycle < 4 ? 'Breathe in' : 'Breathe out', amount: cycle < 4 ? cycle / 4 : 1 - (cycle - 4) / 6 };
}
