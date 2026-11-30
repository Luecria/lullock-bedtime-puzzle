import { createWorld,update,begin,startBreathing } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
const canvas=document.querySelector('#garden'),ctx=canvas.getContext('2d');
const params=new URLSearchParams(location.search);
const seed=Number(params.get('seed')??19),shot=params.get('shot');
const staged=['start','play','end'].includes(shot);
let world=createWorld(Number.isFinite(seed)?seed:19);
world.lessMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const audio=createAudio(staged);
const button=id=>document.getElementById(id);
const actions={
  help(){begin(world);if(world.phase==='puzzle'){world.guiding=true;world.dragging=false;}},
  sound(){const enabled=audio.toggle();button('sound').textContent=enabled?'Sound on':'Sound off';button('sound').setAttribute('aria-pressed',String(enabled));},
  restart(){const lessMotion=world.lessMotion;world=createWorld(world.seed);world.lessMotion=lessMotion;syncUI();}
};
button('begin').onclick=()=>{if(world.phase==='rest')actions.restart();begin(world);canvas.focus();syncUI();};
button('help').onclick=actions.help;button('sound').onclick=actions.sound;
button('rest').onclick=()=>{if(world.phase==='welcome'||world.phase==='puzzle')startBreathing(world);};
button('motion').onclick=()=>{world.lessMotion=!world.lessMotion;button('motion').setAttribute('aria-pressed',String(world.lessMotion));};
button('motion').setAttribute('aria-pressed',String(world.lessMotion));
const pollInput=attachInput(canvas,()=>world,actions);
let previousStatus='';
function syncUI(){
  const settled=world.rings.filter(r=>r.settled).length;
  const status=world.phase==='welcome'?'Begin quietly when you are ready.':world.phase==='puzzle'?`${['Inner','Middle','Outer'][world.selected]} ring selected. ${settled} rings settled. Turn its stem toward the moon, then release.`:world.phase==='breathing'?'Let the night hold it. Two slow breaths.':'Rest now — good night. Press R to begin again.';
  if(status!==previousStatus){button('status').textContent=status;previousStatus=status;}
  button('begin').hidden=world.phase!=='welcome'&&world.phase!=='rest';
  button('begin').textContent=world.phase==='rest'?'Begin again':'Begin quietly';
  button('help').hidden=world.phase==='breathing'||world.phase==='rest';
  button('rest').hidden=world.phase==='breathing'||world.phase==='rest';
}
function completed(){try{const count=Math.max(0,Number(localStorage.getItem('lullock.sessionsCompleted'))||0);localStorage.setItem('lullock.sessionsCompleted',String(count+1));}catch{/* A private garden works without storage. */}}
if(staged){
  stageShot(shot,world);syncUI();render(ctx,world);
  requestAnimationFrame(()=>{render(ctx,world);window.__shotReady=true;});
}else{
  let last=performance.now(),accumulator=0;
  document.addEventListener('visibilitychange',()=>{last=performance.now();accumulator=0;world.dragging=false;world.dragDelta=0;world.turn=0;audio.update(world.dim,document.hidden);});
  function frame(now){
    if(!document.hidden){
      accumulator+=Math.min(0.1,(now-last)/1000);
      while(accumulator>=1/60){pollInput();update(world,1/60);if(world.events.includes('settle'))audio.chime();if(world.events.includes('complete'))completed();accumulator-=1/60;}
      audio.update(world.dim);syncUI();render(ctx,world);
    }
    last=now;requestAnimationFrame(frame);
  }
  syncUI();render(ctx,world);requestAnimationFrame(frame);
}
