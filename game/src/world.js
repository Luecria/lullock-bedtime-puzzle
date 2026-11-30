import { CONFIG as C } from './config.js';
import { createRandom } from './random.js';
export const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle));
export function createWorld(seed=19){
  const random=createRandom(seed);
  return {seed,phase:'welcome',rings:C.radii.map((radius,i)=>({radius,angle:C.initialAngles[i],settled:false,dwell:0,velocity:0,glow:0})),selected:0,guiding:false,dragging:false,turn:0,dragDelta:0,elapsed:0,dim:0,breath:0,lessMotion:false,events:[],completed:false,
    stars:Array.from({length:100},()=>({x:random()*1280,y:random()*740,r:0.5+random()*1.1,a:0.1+random()*0.35})),
    motes:Array.from({length:24},()=>({x:random()*1280,y:random()*800,phase:random()*Math.PI*2}))};
}
export function begin(world){if(world.phase==='welcome')world.phase='puzzle';}
export function selectRing(world,direction){
  for(let step=1;step<=3;step++){const next=(world.selected+direction*step+6)%3;if(!world.rings[next].settled){world.selected=next;world.guiding=false;break;}}
}
export function startBreathing(world){world.phase='breathing';world.breath=0;world.guiding=false;world.dragging=false;world.turn=0;world.dragDelta=0;}
export function breathingCue(world){
  const time=Math.min(world.breath,C.breathingSeconds)%10;
  const inhale=time<C.inhale;
  const progress=inhale?time/C.inhale:(time-C.inhale)/C.exhale;
  const eased=(1-Math.cos(progress*Math.PI))/2;
  return {text:inhale?'Breathe in':'Breathe out',amount:inhale?eased:1-eased,opacity:Math.min(1,progress*8,(1-progress)*8)};
}
export function update(world,dt){
  world.events=[];
  if(world.phase==='welcome')return;
  world.elapsed+=dt;
  for(const ring of world.rings)ring.glow=Math.max(0,ring.glow-dt/4);
  if(world.phase==='puzzle'){
    const ring=world.rings[world.selected];
    if(!ring.settled){
      let desired=world.turn*C.speed;
      if(world.guiding){
        const distance=wrap(-ring.angle);
        desired=Math.sign(distance)*Math.min(C.assistSpeed,Math.abs(distance)*1.8);
        if(Math.abs(distance)<0.015){world.guiding=false;ring.velocity=0;desired=0;}
      }
      if(world.dragging){desired=Math.max(-C.dragSpeed,Math.min(C.dragSpeed,world.dragDelta/dt));world.dragDelta-=desired*dt;}
      else world.dragDelta=0;
      ring.velocity+=(desired-ring.velocity)*(1-Math.exp(-C.easing*dt));
      ring.angle=wrap(ring.angle+ring.velocity*dt);
      const still=!world.dragging&&!world.turn&&!world.guiding&&Math.abs(ring.velocity)<0.018;
      ring.dwell=still&&Math.abs(ring.angle)<C.tolerance?ring.dwell+dt:0;
      if(ring.dwell>=C.dwell){
        ring.settled=true;ring.velocity=0;ring.glow=1;world.events.push('settle');
        if(world.rings.every(r=>r.settled))startBreathing(world);else selectRing(world,1);
      }
    }
  }else if(world.phase==='breathing'){
    world.breath=Math.min(C.breathingSeconds,world.breath+dt);
    if(world.breath>=C.breathingSeconds){world.phase='rest';world.completed=true;world.events.push('complete');}
  }
  const count=world.rings.filter(r=>r.settled).length;
  const target=Math.min(C.dimCap,count*C.dimPerRing+world.elapsed*C.drift);
  world.dim+=(target-world.dim)*(1-Math.exp(-dt/C.dimEaseSeconds));
}
