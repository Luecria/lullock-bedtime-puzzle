import { VIEW, RINGS, COLORS, TAU } from './config.js';
import { createStars } from './random.js';
import { breathingCue } from './world.js';

export function createRenderer(canvas, seed = 19) {
  const ctx = canvas.getContext('2d');
  const stars = createStars(seed);
  let scale = 1, ox = 0, oy = 0;
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
    scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    ox = (canvas.width - VIEW.width * scale) / 2; oy = (canvas.height - VIEW.height * scale) / 2;
  }
  function text(value, x, y, size = 15, color = '#a3b1ad', family = 'sans-serif', align = 'left') {
    ctx.font = `${size}px ${family}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(value, x, y);
  }
  function line(x1, y1, x2, y2, color, width = 1) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  function circle(x, y, radius, color, width = 1, fill = false) {
    ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.lineWidth = width;
    if (fill) { ctx.fillStyle = color; ctx.fill(); } else { ctx.strokeStyle = color; ctx.stroke(); }
  }
  function landscape(state) {
    const sky = ctx.createLinearGradient(0, 0, 0, 800);
    sky.addColorStop(0, '#15262e'); sky.addColorStop(.65, '#24383c'); sky.addColorStop(1, '#182c31');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 800);
    for (const star of stars) { ctx.globalAlpha = star.alpha; circle(star.x, star.y, star.size, '#c3c9b7', 1, true); }
    ctx.globalAlpha = 1;
    // Two quiet, hand-drawn silhouettes; no textures or external art.
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath(); ctx.moveTo(0, 675 + layer * 35);
      for (let x = 0; x <= 1300; x += 20) ctx.lineTo(x, 652 + layer * 34 + Math.sin(x * .004 + layer * 2) * 26 + Math.cos(x * .01 + layer) * 9);
      ctx.lineTo(1280, 800); ctx.lineTo(0, 800); ctx.closePath();
      ctx.fillStyle = ['#1b3036', '#182b30', '#14262c'][layer]; ctx.fill();
    }
    ctx.strokeStyle = '#5d7770'; ctx.lineWidth = 1; ctx.globalAlpha = .27;
    for (let i = 0; i < 21; i++) {
      const x = 45 + i * 61, y = 760 + (i % 3) * 14;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 5, y - 32, x + 3, y - 65); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x - 7, y - 35, 4, 13, -.7, 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // The scene darkens continuously while important reading text is painted afterwards.
    ctx.fillStyle = `rgba(3,9,16,${state.dim * .66})`; ctx.fillRect(0, 0, 1280, 800);
  }
  function moonGarden(state) {
    const x = VIEW.cx, y = VIEW.cy;
    ctx.save(); ctx.translate(x, y);
    ctx.globalAlpha = 1 - state.dim * .48;
    const halo = ctx.createRadialGradient(0, 0, 20, 0, 0, 295);
    halo.addColorStop(0, '#667d6b30'); halo.addColorStop(.6, '#52695b15'); halo.addColorStop(1, '#32484300');
    ctx.fillStyle = halo; ctx.fillRect(-300, -300, 600, 600);
    circle(0, 0, 263, '#667b7050');
    circle(0, 0, 255, '#667b7029');
    for (let i = 0; i < 72; i++) {
      const a = i * TAU / 72;
      line(Math.cos(a) * 257, Math.sin(a) * 257, Math.cos(a) * (i % 6 ? 260 : 265), Math.sin(a) * (i % 6 ? 260 : 265), '#788a7450');
    }
    // All three stems meet this little moon: a visual target, not a timing window.
    line(0, -235, 0, -278, '#a9b39966');
    circle(0, -290, 11, '#c3c5a7', 1, true);
    circle(4, -294, 9, '#21343b', 1, true);
    for (let index = 2; index >= 0; index--) {
      const r = RINGS[index], active = index === state.selected && state.phase === 'puzzle';
      const ink = COLORS[index];
      circle(0, 0, r + 24, active ? '#b3bea24f' : '#82988b20');
      circle(0, 0, r - 25, '#78918428');
      ctx.save(); ctx.rotate(state.angles[index]);
      for (let petal = 0; petal < 8; petal++) {
        const a = petal * TAU / 8 - Math.PI / 2;
        ctx.save(); ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(r - 23, 0); ctx.bezierCurveTo(r - 10, -17, r + 10, -18, r + 23, 0);
        ctx.bezierCurveTo(r + 10, 18, r - 10, 17, r - 23, 0);
        ctx.fillStyle = `${ink}${state.settled[index] ? '25' : '12'}`; ctx.fill();
        ctx.strokeStyle = `${ink}${active || state.settled[index] ? 'ae' : '66'}`; ctx.lineWidth = 1.25; ctx.stroke();
        line(r - 13, 0, r + 13, 0, `${ink}55`);
        ctx.restore();
      }
      // A slightly different leaf points to the moon when this ring is aligned.
      line(0, -r + 21, 0, -r - 21, `${ink}dd`, 2);
      circle(0, -r, 4, ink, 1, true);
      if (active) {
        ctx.beginPath(); ctx.arc(0, 0, r + 29, -.55, .55); ctx.strokeStyle = '#bcc5ab99'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    }
    // A seed held by the three rings.
    circle(0, 0, 42, '#9eae8c55'); circle(0, 0, 35, '#8f9f8222');
    ctx.beginPath(); ctx.ellipse(0, -2, 13, 22, 0, 0, TAU); ctx.strokeStyle = '#c0c6a6bb'; ctx.stroke();
    line(0, -19, 0, 20, '#b1bc9b88');
    ctx.restore();
  }
  function breathingScene(state) {
    const cue = breathingCue(state), ended = state.phase === 'rest';
    const amount = ended || state.reduced ? .45 : (1 - Math.cos(cue.amount * Math.PI)) / 2;
    const radius = 88 + amount * 32;
    const cx = VIEW.cx, cy = VIEW.cy - 16;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 205);
    glow.addColorStop(0, '#8eac8a16'); glow.addColorStop(1, '#8eac8a00');
    ctx.fillStyle = glow; ctx.fillRect(cx - 220, cy - 220, 440, 440);
    circle(cx, cy, radius + 30, '#8ba69b18'); circle(cx, cy, radius + 15, '#a3b59e29');
    circle(cx, cy, radius, '#a8b8a17a');
    circle(cx, cy, 4, '#bdc5a5', 1, true);
    text(ended ? 'Nothing more to do.' : cue.text, cx, cy + 184, 31, '#b6c2b1', 'Georgia', 'center');
    text(ended ? 'You can close this little garden.' : 'Let the circle carry one slow breath.', cx, cy + 220, 14, '#829a94', 'sans-serif', 'center');
  }
  function draw(state) {
    ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle = '#0c161e'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(scale,0,0,scale,ox,oy);
    landscape(state);
    text('L U L L O C K', 65, 61, 17, '#b9c5b9');
    text('a little less awake', 1215, 61, 13, '#8da39c', 'Georgia', 'right');
    line(65, 87, 1215, 87, '#a7b69e22');
    const breathing = ['breathing','rest'].includes(state.phase);
    const title = state.phase === 'welcome' ? 'A place to\nput the day down.' : breathing ? 'Let the\nnight hold it.' : state.settled.filter(Boolean).length > 0 ? 'A little quieter.\nA little closer.' : 'Turn gently.\nFind stillness.';
    text(breathing ? 'THE GARDEN IS AT REST' : 'THE MOON GARDEN', 74, 234, 11, '#a2b69f');
    title.split('\n').forEach((part, i) => text(part, 71, 292 + i * 55, 43, '#c3c9b5', 'Georgia'));
    const lines = state.phase === 'welcome' ? ['One flower, three unhurried rings.', 'Turn their small stems toward the moon.', 'There is nothing to win. Nowhere to rush.'] : breathing ? [state.settled.every(Boolean) ? 'The flower has found its shape.' : 'The garden can wait until tomorrow.', 'Soften your shoulders.', 'Stay for a breath, then let go.'] : ['Turn the ring until its small stem', 'meets the moon. Release, and let it settle.', 'The garden will grow softer around you.'];
    lines.forEach((part, i) => text(part, 74, 407 + i * 27, 15, '#9cafaa', 'Georgia'));
    line(75, 526, 116, 526, '#a4b59a55');
    text(breathing ? 'No need to stay awake for this.' : 'Take all the time you need.', 74, 558, 16, '#acbaa5', 'Georgia');
    if (breathing) breathingScene(state); else moonGarden(state);
    if (!breathing) {
      const label = state.phase === 'welcome' ? 'A SINGLE QUIET PUZZLE' : `${['INNER','MIDDLE','OUTER'][state.selected]} RING · ${state.guiding ? 'SETTLING WITH YOU' : 'TURN & RELEASE'}`;
      text(label, VIEW.cx, 686, 11, '#a0b09c', 'sans-serif', 'center');
      text('drag a ring   ·   ← → turn   ·   ↑ ↓ choose   ·   H gentle help', VIEW.cx, 710, 12, '#7f9890', 'sans-serif', 'center');
    }
    if (state.paused) {
      ctx.fillStyle = '#0a141ccc'; ctx.fillRect(0, 100, 1280, 600);
      text('The garden will wait.', 640, 400, 32, '#bbc6b3', 'Georgia', 'center');
    }
  }
  resize(); window.addEventListener('resize', resize);
  return { draw };
}
