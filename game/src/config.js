// Shared tuning for one unhurried moon garden; angles are measured from the moon.
export const VIEW = Object.freeze({ width: 1280, height: 800, cx: 788, cy: 405 });
export const RINGS = Object.freeze([95, 154, 216]);
export const INITIAL_ANGLES = Object.freeze([0.85, -1.35, 2.1]);
export const TAU = Math.PI * 2;
export const STEP = 1 / 60;
export const TURN_SPEED = 0.38;
export const TURN_EASING = 7;
export const SETTLE_TOLERANCE = 0.11;
export const SETTLE_DWELL = 1.8;
export const DIM_PER_RING = 0.28;
export const DIM_CAP = 0.8;
export const DIM_DRIFT_SECONDS = 1800;
export const DIM_EASING_SECONDS = 7;
export const BREATH_IN = 4;
export const BREATH_OUT = 6;
export const BREATH_SECONDS = 20;
export const SESSION_KEY = 'lullock.sessions-completed';
export const PALETTE = Object.freeze({
  backdrop: '#090e1c', skyTop: '#171d36', skyMiddle: '#263940', skyBottom: '#172b34',
  hills: ['#1c3039', '#162730', '#10212a'], stars: '#d4d6b9',
  rings: ['#c1c5a6', '#9eb9aa', '#9eafb9'], moon: '#dedbc0',
  text: '#c8cebc', muted: '#a5b7b0', faint: '#8da39c', line: '#a7b69e30',
  dark: '#030710', accent: '#c2ceb0'
});
export const AUDIO = Object.freeze({ pad: 0.045, chime: 0.024, breath: 0.012, fade: 2.5 });
