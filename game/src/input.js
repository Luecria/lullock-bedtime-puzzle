import { VIEW, RINGS, TURN_SPEED } from './config.js';

// Pointer travel becomes a bounded angular request; the world eases all actual movement.
export function createInput(canvas, world, actions) {
  const keys = new Set();
  const gameKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyH', 'KeyM', 'KeyR', 'Enter', 'Space']);
  let dragging = false, previous = 0, pending = 0;
  function clear() { keys.clear(); dragging = false; pending = 0; }
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    return {
      x: (event.clientX - rect.left - (rect.width - VIEW.width * scale) / 2) / scale - VIEW.cx,
      y: (event.clientY - rect.top - (rect.height - VIEW.height * scale) / 2) / scale - VIEW.cy
    };
  }
  window.addEventListener('keydown', event => {
    if (!gameKeys.has(event.code)) return;
    // Leave native button activation intact, including keyboard sound consent.
    if (event.target instanceof HTMLButtonElement && ['Enter', 'Space'].includes(event.code)) return;
    event.preventDefault();
    if (event.repeat && !['ArrowLeft', 'ArrowRight'].includes(event.code)) return;
    if (event.code === 'KeyM') actions.mute();
    else if (event.code === 'KeyR') { clear(); actions.restart(); }
    else if (event.code === 'Enter' || event.code === 'Space') world.begin();
    else if (event.code === 'KeyH') world.help();
    else if (event.code === 'ArrowUp' || event.code === 'ArrowDown') {
      const step = event.code === 'ArrowUp' ? 1 : -1;
      for (let offset = 1; offset <= 3; offset++) {
        const index = (world.state.selected + offset * step + 6) % 3;
        if (!world.state.settled[index]) { world.select(index); break; }
      }
    }
    keys.add(event.code);
  });
  window.addEventListener('keyup', event => {
    if (gameKeys.has(event.code) && !(event.target instanceof HTMLButtonElement && ['Enter','Space'].includes(event.code))) event.preventDefault();
    keys.delete(event.code);
  });
  window.addEventListener('blur', clear);
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    canvas.focus();
    if (world.state.phase === 'welcome') { world.begin(); return; }
    if (world.state.phase !== 'puzzle') return;
    const p = point(event), radius = Math.hypot(p.x, p.y);
    const index = RINGS.findIndex(r => Math.abs(radius - r) < 28);
    if (index < 0 || world.state.settled[index]) return;
    world.select(index); dragging = true; pending = 0;
    previous = Math.atan2(p.y, p.x);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!dragging) return;
    const p = point(event), angle = Math.atan2(p.y, p.x);
    pending = Math.max(-0.24, Math.min(0.24, pending + Math.atan2(Math.sin(angle - previous), Math.cos(angle - previous))));
    previous = angle;
  });
  function release() { dragging = false; pending = 0; }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('lostpointercapture', release);
  return {
    clear,
    held: () => dragging,
    direction(dt) {
      const keyboard = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
      if (keyboard) { pending = 0; return keyboard; }
      const travel = Math.max(-TURN_SPEED * dt, Math.min(TURN_SPEED * dt, pending));
      pending -= travel;
      return dt > 0 ? travel / (TURN_SPEED * dt) : 0;
    }
  };
}
