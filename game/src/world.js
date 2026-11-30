// Browser-free simulation: rotate, release, settle, soften, breathe, rest.
import {
  INITIAL_ANGLES, TAU, TURN_SPEED, TURN_EASING, SETTLE_TOLERANCE, SETTLE_DWELL,
  DIM_PER_RING, DIM_CAP, DIM_DRIFT_SECONDS, DIM_EASING_SECONDS,
  BREATH_IN, BREATH_OUT, BREATH_SECONDS
} from './config.js';

export const wrapAngle = angle => ((angle + Math.PI) % TAU + TAU) % TAU - Math.PI;
export function createWorld() {
  const state = {};
  function reset() {
    const reduced = state.reduced ?? false;
    Object.assign(state, {
      phase: 'welcome', angles: [...INITIAL_ANGLES], settled: [false, false, false],
      selected: 0, dwell: 0, elapsed: 0, dim: 0, breath: 0, velocity: 0,
      guiding: false, held: false, reduced, paused: false, glow: [0, 0, 0]
    });
  }
  function begin() { if (state.phase === 'welcome') state.phase = 'puzzle'; }
  function select(index) {
    if (state.phase !== 'puzzle' || !Number.isInteger(index) || index < 0 || index > 2 || state.settled[index]) return;
    state.selected = index;
    state.guiding = false;
    state.dwell = 0;
    state.velocity = 0;
  }
  function help() {
    if (state.phase === 'puzzle') { state.guiding = true; state.dwell = 0; }
  }
  function rest() {
    if (state.phase === 'welcome' || state.phase === 'puzzle') {
      state.phase = 'breathing'; state.breath = 0; state.velocity = 0;
      state.guiding = false; state.held = false; state.dwell = 0;
    }
  }
  function update(dt, direction = 0, held = false) {
    if (state.paused || !Number.isFinite(dt) || dt <= 0) return;
    direction = Math.max(-1, Math.min(1, direction));
    for (let i = 0; i < 3; i++) state.glow[i] = Math.max(0, state.glow[i] - dt / 5);
    if (state.phase === 'puzzle') {
      state.elapsed += dt;
      state.held = held;
      const i = state.selected;
      if (direction || held) state.guiding = false;
      const wanted = state.guiding ? -Math.sign(state.angles[i]) * TURN_SPEED : direction * TURN_SPEED;
      state.velocity += (wanted - state.velocity) * (1 - Math.exp(-TURN_EASING * dt));
      // Finish the easing tail instead of carrying imperceptible motion indefinitely.
      if (wanted === 0 && Math.abs(state.velocity) < 0.00001) state.velocity = 0;
      const delta = state.velocity * dt;
      if (state.guiding && Math.abs(state.angles[i]) <= Math.abs(delta)) {
        state.angles[i] = 0; state.velocity = 0;
      } else if (delta !== 0) state.angles[i] = wrapAngle(state.angles[i] + delta);
      const still = !held && !direction && Math.abs(state.velocity) < 0.018;
      if (still && Math.abs(state.angles[i]) < SETTLE_TOLERANCE) {
        state.dwell += dt;
        state.angles[i] *= Math.exp(-dt * 1.8);
        if (state.dwell >= SETTLE_DWELL) {
          state.angles[i] = 0; state.settled[i] = true; state.glow[i] = 1;
          state.guiding = false; state.dwell = 0; state.velocity = 0;
          const next = state.settled.indexOf(false);
          if (next < 0) rest(); else state.selected = next;
        }
      } else state.dwell = 0;
    } else if (state.phase === 'breathing') {
      const nextBreath = state.breath + dt;
      state.breath = nextBreath >= BREATH_SECONDS - 1e-9 ? BREATH_SECONDS : nextBreath;
      if (state.breath >= BREATH_SECONDS) state.phase = 'rest';
    }
    const count = state.settled.filter(Boolean).length;
    const target = ['breathing', 'rest'].includes(state.phase) ? DIM_CAP
      : Math.min(DIM_CAP, count * DIM_PER_RING + state.elapsed / DIM_DRIFT_SECONDS);
    state.dim += (target - state.dim) * (1 - Math.exp(-dt / DIM_EASING_SECONDS));
  }
  reset();
  return { state, reset, begin, select, help, rest, update };
}

export function breathingCue(state) {
  const cycle = Math.max(0, Math.min(BREATH_SECONDS, state.breath)) % (BREATH_IN + BREATH_OUT);
  const inhale = cycle < BREATH_IN;
  const progress = inhale ? cycle / BREATH_IN : (cycle - BREATH_IN) / BREATH_OUT;
  return {
    text: inhale ? 'Breathe in' : 'Breathe out',
    amount: inhale ? progress : 1 - progress,
    opacity: 0.28 + 0.72 * Math.sin(Math.PI * progress) ** 0.6
  };
}
