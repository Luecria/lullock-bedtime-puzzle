// All garden artwork is drawn here with canvas paths, without downloaded assets.
import { VIEW, RINGS, PALETTE as P, TAU } from './config.js';
import { createRandom } from './random.js';
import { breathingCue } from './world.js';

export function createRenderer(canvas, seed = 19) {
  const c = canvas.getContext('2d');
  const random = createRandom(seed);
  const stars = Array.from({ length: 76 }, () => ({
    x: random() * VIEW.width, y: random() * 640,
    size: 0.4 + random() * 1.1, alpha: 0.12 + random() * 0.28
  }));
  let scale = 1, ox = 0, oy = 0, lastState;
  function text(value, x, y, size = 15, color = P.muted, serif = false, align = 'left') {
    c.font = `${size}px ${serif ? 'Georgia, serif' : 'system-ui, sans-serif'}`;
    c.fillStyle = color; c.textAlign = align; c.fillText(value, x, y);
  }
  function line(x, y, xx, yy, color, width = 1) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(xx, yy);
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function circle(x, y, r, color, fill = false, width = 1) {
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = width;
    if (fill) { c.fillStyle = color; c.fill(); }
    else { c.strokeStyle = color; c.stroke(); }
  }
  function sky() {
    const gradient = c.createLinearGradient(0, 0, 0, VIEW.height);
    gradient.addColorStop(0, P.skyTop); gradient.addColorStop(0.65, P.skyMiddle); gradient.addColorStop(1, P.skyBottom);
    c.fillStyle = gradient; c.fillRect(0, 0, VIEW.width, VIEW.height);
    for (const star of stars) {
      c.globalAlpha = star.alpha; circle(star.x, star.y, star.size, P.stars, true);
    }
    c.globalAlpha = 1;
    for (let layer = 0; layer < 3; layer++) {
      c.beginPath(); c.moveTo(0, 680 + layer * 35);
      for (let x = 0; x <= 1300; x += 20) {
        c.lineTo(x, 654 + layer * 34 + Math.sin(x * 0.004 + layer * 2) * 26 + Math.cos(x * 0.01 + layer) * 9);
      }
      c.lineTo(1280, 800); c.lineTo(0, 800); c.closePath(); c.fillStyle = P.hills[layer]; c.fill();
    }
    c.globalAlpha = 0.25;
    for (let i = 0; i < 21; i++) {
      const x = 45 + i * 61, y = 762 + i % 3 * 14;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 5, y - 32, x + 3, y - 65);
      c.strokeStyle = P.rings[1]; c.lineWidth = 1; c.stroke();
      c.beginPath(); c.ellipse(x - 7, y - 35, 4, 13, -0.7, 0, TAU); c.stroke();
    }
    c.globalAlpha = 1;
  }
  function moonGarden(s) {
    c.save(); c.translate(VIEW.cx, VIEW.cy);
    const halo = c.createRadialGradient(0, 0, 20, 0, 0, 295);
    halo.addColorStop(0, '#9eb69b25'); halo.addColorStop(1, '#9eb69b00');
    c.fillStyle = halo; c.fillRect(-300, -300, 600, 600);
    circle(0, 0, 263, '#82998c66'); circle(0, 0, 255, '#82998c33');
    for (let tick = 0; tick < 72; tick++) {
      const a = tick * TAU / 72, r = tick % 6 ? 260 : 265;
      line(Math.cos(a) * 257, Math.sin(a) * 257, Math.cos(a) * r, Math.sin(a) * r, '#a4b69866');
    }
    line(0, -235, 0, -278, '#c3c9a777');
    c.shadowColor = P.moon; c.shadowBlur = 15;
    circle(0, -290, 11, P.moon, true); c.shadowBlur = 0;
    circle(4, -294, 9, P.skyTop, true);
    for (let i = 2; i >= 0; i--) {
      const r = RINGS[i], ink = P.rings[i];
      const active = i === s.selected && s.phase === 'puzzle';
      circle(0, 0, r + 24, active ? '#cfdbb66b' : '#95b19c2b');
      circle(0, 0, r - 25, '#95b19c33');
      c.save(); c.rotate(s.angles[i]);
      if (s.settled[i]) {
        const pulse = s.reduced ? 0 : Math.sin(Math.PI * s.glow[i]);
        c.shadowColor = ink; c.shadowBlur = 5 + pulse * 13;
      }
      for (let petal = 0; petal < 8; petal++) {
        c.save(); c.rotate(petal * TAU / 8 - Math.PI / 2);
        c.beginPath(); c.moveTo(r - 23, 0);
        c.bezierCurveTo(r - 10, -17, r + 10, -18, r + 23, 0);
        c.bezierCurveTo(r + 10, 18, r - 10, 17, r - 23, 0);
        c.fillStyle = ink + (s.settled[i] ? '33' : '16'); c.fill();
        c.strokeStyle = ink + (active || s.settled[i] ? 'dd' : '88'); c.lineWidth = 1.25; c.stroke();
        line(r - 13, 0, r + 13, 0, ink + '66'); c.restore();
      }
      line(0, -r + 21, 0, -r - 21, ink, 2);
      circle(0, -r, 4, ink, true);
      c.shadowBlur = 0;
      if (active) {
        c.beginPath(); c.arc(0, 0, r + 29, -0.55, 0.55);
        c.strokeStyle = '#d2dbbd99'; c.lineWidth = 2; c.stroke();
      }
      c.restore();
    }
    circle(0, 0, 42, '#c1cba16b'); circle(0, 0, 35, '#b4c1a133');
    c.beginPath(); c.ellipse(0, -2, 13, 22, 0, 0, TAU); c.strokeStyle = P.accent; c.stroke();
    line(0, -19, 0, 20, '#b4c1a199'); c.restore();
  }
  function breathCircle(s) {
    const cue = breathingCue(s), ended = s.phase === 'rest';
    const amount = s.reduced || ended ? 0.45 : (1 - Math.cos(cue.amount * Math.PI)) / 2;
    const radius = 88 + 32 * amount, x = VIEW.cx, y = VIEW.cy - 16;
    const glow = c.createRadialGradient(x, y, 0, x, y, 200);
    glow.addColorStop(0, '#acc4a627'); glow.addColorStop(1, '#acc4a600');
    c.fillStyle = glow; c.fillRect(x - 210, y - 210, 420, 420);
    circle(x, y, radius, '#d0d8ba', false, 1.4);
  }
  function draw(s) {
    lastState = s;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = P.backdrop;
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.setTransform(scale, 0, 0, scale, ox, oy);
    sky();
    const breathing = s.phase === 'breathing' || s.phase === 'rest';
    if (breathing) breathCircle(s); else moonGarden(s);
    // Dim the entire painted garden smoothly, then paint readable language over it.
    c.fillStyle = P.dark; c.globalAlpha = s.dim; c.fillRect(0, 0, VIEW.width, VIEW.height); c.globalAlpha = 1;
    text('L U L L O C K', 65, 61, 17, P.text);
    text('a little less awake', 1215, 61, 13, P.faint, true, 'right');
    line(65, 87, 1215, 87, P.line);
    const title = s.phase === 'welcome' ? ['A place to', 'put the day down.']
      : breathing ? ['Let the', 'night hold it.']
      : s.settled.some(Boolean) ? ['A little quieter.', 'A little closer.'] : ['Turn gently.', 'Find stillness.'];
    text(breathing ? 'THE GARDEN IS AT REST' : 'THE MOON GARDEN', 74, 234, 11, P.accent);
    title.forEach((part, i) => text(part, 71, 292 + i * 55, 43, P.text, true));
    const lines = s.phase === 'welcome'
      ? ['One flower, three unhurried rings.', 'Let each small stem find the moon.', 'Nothing to win. Nowhere to hurry.']
      : breathing ? [s.settled.every(Boolean) ? 'The flower has found its shape.' : 'The garden can wait until tomorrow.', 'Let your shoulders soften.', 'One slow breath, then another.']
      : ['Turn a small stem toward the moon.', 'Release the ring. Let it settle there.', 'The garden grows quieter with you.'];
    lines.forEach((part, i) => text(part, 74, 407 + i * 27, 15, P.muted, true));
    line(75, 526, 116, 526, '#b4c59e66');
    text(breathing ? 'No need to stay awake for this.' : 'Take all the time you need.', 74, 558, 16, P.accent, true);
    if (breathing) {
      const ended = s.phase === 'rest', cue = breathingCue(s);
      c.globalAlpha = ended || s.reduced ? 1 : cue.opacity;
      text(ended ? 'rest now — good night' : cue.text, VIEW.cx, 566, 30, P.text, true, 'center');
      c.globalAlpha = 1;
      if (ended) {
        text('Nothing more to do.', VIEW.cx, 604, 14, P.muted, true, 'center');
        text('You can close this little garden.', VIEW.cx, 630, 14, P.muted, true, 'center');
      } else text('Let the circle carry your breath.', VIEW.cx, 604, 13, P.muted, true, 'center');
      if (ended) text('begin again · R', VIEW.cx, 686, 12, P.faint, false, 'center');
    } else {
      const label = s.phase === 'welcome' ? 'A SINGLE QUIET PUZZLE'
        : `${['INNER','MIDDLE','OUTER'][s.selected]} RING · ${s.guiding ? 'SETTLING WITH YOU' : 'TURN & RELEASE'}`;
      text(label, VIEW.cx, 686, 11, P.muted, false, 'center');
      text('drag a ring · ← → turn · ↑ ↓ choose · H gentle help', VIEW.cx, 710, 12, P.faint, false, 'center');
    }
  }
  function resize() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * ratio); canvas.height = Math.round(window.innerHeight * ratio);
    scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    ox = (canvas.width - VIEW.width * scale) / 2; oy = (canvas.height - VIEW.height * scale) / 2;
    if (lastState) draw(lastState);
  }
  resize(); window.addEventListener('resize', resize);
  return { draw };
}
