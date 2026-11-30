import { createWorld, breathingCue } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createQuietAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas, Number(params.get('seed') || 19));
const audio = createQuietAudio();
const input = createInput(canvas, world, audio.wake);
const begin = document.getElementById('begin');
const settle = document.getElementById('settle');
const rest = document.getElementById('rest');
const sound = document.getElementById('sound');
const motion = document.getElementById('motion');
world.state.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
motion.setAttribute('aria-pressed', String(world.state.reduced));
begin.addEventListener('click', () => { world.begin(); audio.wake(); canvas.focus(); });
settle.addEventListener('click', () => { world.state.guiding = true; audio.wake(); });
rest.addEventListener('click', () => world.rest());
sound.addEventListener('click', () => {
  const enabled = audio.toggle(); sound.textContent = enabled ? 'Sound on' : 'Sound off'; sound.setAttribute('aria-pressed', String(enabled));
});
motion.addEventListener('click', () => {
  world.state.reduced = !world.state.reduced;
  motion.setAttribute('aria-pressed', String(world.state.reduced));
});
document.addEventListener('visibilitychange', () => { world.state.paused = document.hidden; audio.update(world.state); });
let announcement = '';
function interfaceState() {
  const s = world.state;
  begin.hidden = s.phase !== 'welcome';
  settle.hidden = rest.hidden = s.phase !== 'puzzle';
  const next = s.phase === 'breathing' ? breathingCue(s).text : s.phase === 'rest' ? 'Nothing more to do. You can close this garden.' : s.phase === 'welcome' ? 'Lullock. Begin quietly when you are ready.' : `${['Inner','Middle','Outer'][s.selected]} ring. Turn its stem toward the moon, then release. Press H for gentle help.`;
  if (announcement !== next) { status.textContent = next; announcement = next; }
}
const shot = params.get('shot');
if (shot) {
  stageShot(shot, world); interfaceState();
  requestAnimationFrame(() => { renderer.draw(world.state); requestAnimationFrame(() => { renderer.draw(world.state); window.__shotReady = true; }); });
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    world.update(dt, input.direction(dt)); audio.update(world.state); interfaceState(); renderer.draw(world.state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
