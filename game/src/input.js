import { VIEW, RINGS } from './config.js';
export function createInput(canvas, world, wakeAudio) {
  const keys = new Set();
  let dragging = false, lastAngle = 0, turn = 0;
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    return { x: (event.clientX - rect.left - (rect.width - VIEW.width * scale) / 2) / scale - VIEW.cx, y: (event.clientY - rect.top - (rect.height - VIEW.height * scale) / 2) / scale - VIEW.cy };
  }
  window.addEventListener('keydown', event => {
    if (event.target instanceof HTMLButtonElement) return;
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Space','KeyH'].includes(event.code)) return;
    event.preventDefault(); wakeAudio();
    if (event.code === 'Enter' || event.code === 'Space') world.begin();
    if (!event.repeat && ['ArrowUp','ArrowDown'].includes(event.code)) {
      const step = event.code === 'ArrowUp' ? 1 : -1;
      for (let n = 1; n <= 3; n++) {
        const i = (world.state.selected + step * n + 6) % 3;
        if (!world.state.settled[i]) { world.select(i); break; }
      }
    }
    if (event.code === 'KeyH') world.state.guiding = true;
    keys.add(event.code);
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  window.addEventListener('blur', () => { keys.clear(); dragging = false; turn = 0; });
  canvas.addEventListener('pointerdown', event => {
    wakeAudio(); canvas.focus();
    if (world.state.phase === 'welcome') { world.begin(); return; }
    const p = point(event), radius = Math.hypot(p.x, p.y);
    const i = RINGS.findIndex(r => Math.abs(radius - r) < 30);
    if (i < 0 || world.state.settled[i]) return;
    world.select(i); dragging = true; lastAngle = Math.atan2(p.y, p.x); canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!dragging) return;
    const p = point(event), angle = Math.atan2(p.y, p.x);
    const delta = Math.atan2(Math.sin(angle - lastAngle), Math.cos(angle - lastAngle));
    turn = Math.max(-.5, Math.min(.5, turn + delta)); lastAngle = angle;
  });
  function release() { dragging = false; turn = 0; }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  return { direction(dt) {
    const key = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
    if (key) return key;
    const used = Math.max(-dt * .38, Math.min(dt * .38, turn));
    turn -= used;
    return dt ? used / (dt * .38) : 0;
  } };
}
