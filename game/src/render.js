import { CONFIG as C } from './config.js';
import { breathingCue } from './world.js';
const P=C.palette;
function text(ctx,value,x,y,size,color=P.ink,font='Georgia',align='left'){
  ctx.fillStyle=color;ctx.font=`${size}px ${font}`;ctx.textAlign=align;ctx.fillText(value,x,y);
}
function line(ctx,x1,y1,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function circle(ctx,x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function halo(ctx,x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');circle(ctx,x,y,r,g);}
function leaf(ctx,x,y,angle,length,width,color){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(width,-length*0.35,width*0.8,-length*0.85,0,-length);ctx.bezierCurveTo(-width*0.8,-length*0.85,-width,-length*0.35,0,0);ctx.fill();
  line(ctx,0,-2,0,-length*0.83,'#e8e4c72b',0.7);ctx.restore();
}
function drawRing(ctx,ring,index,world){
  const selected=index===world.selected&&world.phase==='puzzle';
  const radius=ring.radius;
  ctx.save();ctx.translate(C.cx,C.cy);
  if(selected){ctx.strokeStyle='#d8d5b526';ctx.lineWidth=24;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();}
  ctx.strokeStyle=ring.settled?'#d4c89790':'#9aaca355';ctx.lineWidth=1.3;
  ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#c8c5a412';ctx.beginPath();ctx.arc(0,0,radius+6,0,Math.PI*2);ctx.stroke();
  ctx.rotate(ring.angle);
  const count=[12,18,24][index];
  for(let i=0;i<count;i++){
    const angle=i/count*Math.PI*2;
    const x=Math.sin(angle)*radius,y=-Math.cos(angle)*radius;
    const color=ring.settled?(i%3?'#b5c3a5':'#d5c59a'):(i%3?'#819e91':'#b9b191');
    leaf(ctx,x,y,angle+0.5,22+index*4,6+index*1.5,color);
    leaf(ctx,x,y,angle-0.65,15+index*3,4+index,color+'b0');
    circle(ctx,x,y,1.8,'#d9c694');
  }
  // A small gold stem at the top of every ring is the alignment marker.
  line(ctx,0,-radius+10,0,-radius-28,P.moon,2);
  leaf(ctx,0,-radius-9,0.65,17,5,P.moon);
  circle(ctx,0,-radius-29,3,P.moon);
  if(ring.settled){
    halo(ctx,0,-radius-24,32+ring.glow*20,'#ead79e40');
    ctx.strokeStyle=`rgba(235,218,167,${0.1+ring.glow*0.3})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();
  }
  if(selected&&ring.dwell>0){ctx.strokeStyle='#f0dfb6';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,radius,-Math.PI/2,-Math.PI/2+Math.PI*2*ring.dwell/C.dwell);ctx.stroke();}
  ctx.restore();
}
export function render(ctx,world){
  ctx.clearRect(0,0,C.width,C.height);
  const bg=ctx.createLinearGradient(0,0,1280,800);bg.addColorStop(0,'#19233d');bg.addColorStop(0.6,P.sky);bg.addColorStop(1,'#0a1727');ctx.fillStyle=bg;ctx.fillRect(0,0,1280,800);
  halo(ctx,790,330,520,'#6f878521');halo(ctx,120,720,450,'#40645a16');
  world.stars.forEach(star=>circle(ctx,star.x,star.y,star.r,`rgba(222,224,211,${star.a})`));
  // Fine horizon contours suggest a quiet garden without introducing a scene change.
  for(let i=0;i<4;i++){
    ctx.beginPath();ctx.moveTo(0,620+i*32);ctx.bezierCurveTo(220,550+i*36,360,750+i*18,670,694+i*27);ctx.bezierCurveTo(950,640+i*23,1090,710+i*16,1280,620+i*35);ctx.strokeStyle='#819e9110';ctx.lineWidth=1;ctx.stroke();
  }
  world.motes.forEach((m,i)=>{const drift=world.lessMotion?0:Math.sin(world.elapsed*0.045+m.phase)*6;halo(ctx,m.x,m.y+drift,5,i%2?'#bcb77e12':'#8cba9b14');circle(ctx,m.x,m.y+drift,1,i%2?'#c8bd794d':'#9ebd9955');});
  const breathing=world.phase==='breathing'||world.phase==='rest';
  halo(ctx,C.cx,106,82,'#f5dfaf1c');circle(ctx,C.cx,106,17,P.moon);circle(ctx,C.cx+8,100,15,'#283346');
  line(ctx,C.cx,143,C.cx,155,'#d9c99c80');circle(ctx,C.cx,161,2,'#ded0a8');
  if(!breathing){
    ctx.setLineDash([2,9]);line(ctx,C.cx,177,C.cx,316,'#e6d7aa20');ctx.setLineDash([]);
    world.rings.slice().reverse().forEach((ring,i)=>drawRing(ctx,ring,2-i,world));
    halo(ctx,C.cx,C.cy,70,'#ccdcba14');
    // The central seed is a little sleeping bud.
    leaf(ctx,C.cx,C.cy+13,-0.36,33,12,'#bac2a1');leaf(ctx,C.cx+2,C.cy+13,0.42,30,10,'#d0c4a0');
    circle(ctx,C.cx,C.cy+20,2,'#b8c2a1');
  }else{
    const cue=breathingCue(world),rest=world.phase==='rest';
    const radius=rest?62:58+cue.amount*38;
    halo(ctx,C.cx,C.cy,radius*2,'#d9d1b91e');
    ctx.strokeStyle='#dcd2ad';ctx.lineWidth=1;ctx.beginPath();ctx.arc(C.cx,C.cy,radius,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#cbcbae35';ctx.beginPath();ctx.arc(C.cx,C.cy,radius+10,0,Math.PI*2);ctx.stroke();
    circle(ctx,C.cx,C.cy,3,'#ded6b3');
  }
  // Only the scene darkens; the reading layer below retains a soft, legible contrast.
  ctx.fillStyle=`rgba(2,5,13,${world.dim})`;ctx.fillRect(0,0,1280,800);
  text(ctx,'L U L L O C K',83,88,17,'#dfd7bf','system-ui');
  text(ctx,'T H E  M O O N  G A R D E N',83,117,10,'#9faeaf','system-ui');
  line(ctx,84,149,128,149,'#8b9c995c');
  const settled=world.rings.filter(r=>r.settled).length;
  if(!breathing){
    text(ctx,settled?'A little quieter.':'Turn gently.',83,272,44);
    text(ctx,settled?'A little closer.':'Find stillness.',83,326,44);
    text(ctx,'One small garden for the end of the day.',85,376,16,'#aeb8bd');
    text(ctx,'Turn each stem toward the moon.',85,407,16,'#aeb8bd');
    text(ctx,'Let go. Give it a moment to settle.',85,436,16,'#aeb8bd');
    const names=['Inner garden','Middle garden','Outer garden'];
    world.rings.forEach((ring,i)=>{
      const y=512+i*32;circle(ctx,91,y-4,ring.settled?3.5:2.5,ring.settled?'#cbc59e':i===world.selected?'#b8c7b9':'#566876');
      text(ctx,names[i],108,y,13,ring.settled?'#c7cbb8':'#9eafb1','system-ui');
      const statusX=108+ctx.measureText(names[i]).width;
      if(ring.settled)text(ctx,' — settled',statusX,y,13,'#9ba68f','system-ui');
      else if(i===world.selected)text(ctx,world.guiding?' — gently turning':' — yours to turn',statusX,y,13,'#849995','system-ui');
    });
    text(ctx,world.phase==='welcome'?'A quiet place to begin.':`${names[world.selected]} · ${world.guiding?'following the moon':world.rings[world.selected].dwell>0?'finding stillness':'turn, then release'}`,C.cx,686,15,'#c3ccbf','Georgia','center');
    text(ctx,'DRAG TO TURN  ·  ← → NUDGE  ·  ↑ ↓ CHOOSE  ·  H GENTLE HELP',C.cx,710,10,'#97aaa9','system-ui','center');
  }else{
    text(ctx,'Let the night',83,272,44);text(ctx,'hold it.',83,326,44);
    text(ctx,'You have done enough for today.',85,381,16,'#aeb8bd');
    text(ctx,'There is nowhere else to get to.',85,410,16,'#aeb8bd');
    if(world.phase==='rest'){
      text(ctx,'rest now — good night',C.cx,575,27,'#ddd8c4','Georgia','center');
      text(ctx,'Nothing more to do. You can close this little garden.',C.cx,619,15,'#a9b4b4','Georgia','center');
      text(ctx,'begin again · R',C.cx,686,13,'#a9b4b4','system-ui','center');
    }else{
      const cue=breathingCue(world);ctx.globalAlpha=0.45+cue.opacity*0.55;text(ctx,cue.text.toLowerCase(),C.cx,575,30,'#e0d9c2','Georgia','center');ctx.globalAlpha=1;
      text(ctx,'Let your breath find its own pace.',C.cx,619,15,'#a9b4b4','Georgia','center');
      text(ctx,'nothing to turn · nothing to finish',C.cx,686,13,'#a9b4b4','Georgia','center');
    }
    text(ctx,'R BEGIN AGAIN  ·  M SOUND',C.cx,710,10,'#97aaa9','system-ui','center');
  }
  text(ctx,'a little less awake',1194,88,13,'#9eacb1','Georgia','right');
}
