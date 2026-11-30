// The browser owns input, audio and storage; the garden advances only in fixed steps.
import { STEP, SESSION_KEY } from './config.js';
import { createWorld, breathingCue } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createQuietAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const parsedSeed = Number.parseInt(params.get('seed') ?? '19', 10);
const seed = Number.isFinite(parsedSeed) ? parsedSeed : 19;
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const buttons = Object.fromEntries(['begin', 'settle', 'sound', 'motion', 'rest'].map(id => [id, document.getElementById(id)]));
const world = createWorld();
const renderer = createRenderer(canvas, seed);
const audio = createQuietAudio(Boolean(shot));
world.state.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let announced = '', recorded = false;

function soundLabel(enabled) {
  buttons.sound.textContent = enabled ? 'Sound on' : 'Sound off';
  buttons.sound.setAttribute('aria-pressed', String(enabled));
}
function restart() {
  world.reset(); world.begin(); recorded = false; canvas.focus();
}
function interfaceState() {
  const s = world.state;
  buttons.begin.hidden = s.phase !== 'welcome' && s.phase !== 'rest';
  buttons.begin.textContent = s.phase === 'rest' ? 'Begin again' : 'Begin quietly';
  buttons.settle.hidden = s.phase !== 'puzzle';
  buttons.rest.hidden = s.phase === 'breathing' || s.phase === 'rest';
  buttons.motion.setAttribute('aria-pressed', String(s.reduced));
  const message = s.phase === 'welcome' ? 'Lullock. A small moon garden. Begin whenever you wish.'
    : s.phase === 'breathing' ? breathingCue(s).text
    : s.phase === 'rest' ? 'Rest now — good night. Nothing more to do. Press R to begin again.'
    : `${['Inner','Middle','Outer'][s.selected]} ring. Turn its stem toward the moon, then release. H offers gentle help.`;
  if (announced !== message) { status.textContent = message; announced = message; }
}
function recordSession() {
  if (recorded || world.state.phase !== 'rest') return;
  recorded = true;
  try {
    const previous = Number.parseInt(window.localStorage.getItem(SESSION_KEY) ?? '0', 10);
    window.localStorage.setItem(SESSION_KEY, String((Number.isSafeInteger(previous) && previous >= 0 ? previous : 0) + 1));
  } catch { /* A private garden works when local storage is unavailable, too. */ }
}
if (shot) {
  stageShot(shot, world); interfaceState();
  requestAnimationFrame(() => {
    renderer.draw(world.state);
    requestAnimationFrame(() => { renderer.draw(world.state); window.__shotReady = true; });
  });
} else {
  const input = createInput(canvas, world, { mute: () => soundLabel(audio.mute()), restart });
  buttons.begin.addEventListener('click', () => {
    if (world.state.phase === 'rest') restart(); else world.begin();
    canvas.focus();
  });
  buttons.settle.addEventListener('click', () => { world.help(); canvas.focus(); });
  buttons.rest.addEventListener('click', () => { input.clear(); world.rest(); canvas.focus(); });
  buttons.sound.addEventListener('click', () => soundLabel(audio.toggle()));
  buttons.motion.addEventListener('click', () => { world.state.reduced = !world.state.reduced; });
  let last = performance.now(), accumulator = 0;
  document.addEventListener('visibilitychange', () => {
    world.state.paused = document.hidden; input.clear(); accumulator = 0; last = performance.now(); audio.update(world.state);
  });
  function frame(now) {
    const elapsed = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now;
    if (!world.state.paused) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        world.update(STEP, input.direction(STEP), input.held()); accumulator -= STEP;
      }
      recordSession();
    } else accumulator = 0;
    audio.update(world.state); interfaceState(); renderer.draw(world.state);
    requestAnimationFrame(frame);
  }
  interfaceState(); requestAnimationFrame(frame);
}
