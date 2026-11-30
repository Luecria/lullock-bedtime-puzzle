import { CONFIG as C } from './config.js';
import { begin,selectRing,wrap } from './world.js';
export function attachInput(canvas,getWorld,actions){
  const held=new Set();let lastAngle=0;
  const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','h','m','r','Enter',' '];
  function release(){const w=getWorld();w.dragging=false;w.dragDelta=0;}
  window.addEventListener('keydown',event=>{
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(!keys.includes(key))return;
    event.preventDefault();held.add(key);
    if(event.repeat)return;
    const w=getWorld();
    if(key==='Enter'||key===' ')begin(w);
    if(key==='h')actions.help();if(key==='m')actions.sound();if(key==='r')actions.restart();
    if(key==='ArrowUp')selectRing(w,-1);if(key==='ArrowDown')selectRing(w,1);
  });
  window.addEventListener('keyup',event=>{held.delete(event.key);if(keys.includes(event.key))event.preventDefault();});
  window.addEventListener('blur',()=>{held.clear();release();});
  canvas.addEventListener('pointerdown',event=>{
    const w=getWorld();begin(w);if(w.phase!=='puzzle')return;
    const box=canvas.getBoundingClientRect();const x=(event.clientX-box.left)*C.width/box.width-C.cx,y=(event.clientY-box.top)*C.height/box.height-C.cy;
    const distance=Math.hypot(x,y);
    const nearest=w.rings.map((r,i)=>({i,d:Math.abs(r.radius-distance)})).sort((a,b)=>a.d-b.d)[0];
    if(nearest.d>34||w.rings[nearest.i].settled)return;
    w.selected=nearest.i;w.guiding=false;w.dragging=true;w.dragDelta=0;lastAngle=Math.atan2(y,x);canvas.setPointerCapture(event.pointerId);canvas.focus();
  });
  canvas.addEventListener('pointermove',event=>{
    const w=getWorld();if(!w.dragging)return;const box=canvas.getBoundingClientRect();
    const angle=Math.atan2((event.clientY-box.top)*C.height/box.height-C.cy,(event.clientX-box.left)*C.width/box.width-C.cx);
    w.dragDelta=wrap(w.dragDelta+wrap(angle-lastAngle));lastAngle=angle;
  });
  canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
  return ()=>{const w=getWorld();w.turn=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'));if(w.turn)w.guiding=false;};
}
