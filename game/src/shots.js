export function stageShot(name,world){
  world.phase='puzzle';world.selected=0;world.elapsed=0;world.dim=0;world.breath=0;
  world.guiding=false;world.dragging=false;world.turn=0;world.dragDelta=0;
  world.rings.forEach((ring,i)=>{ring.settled=false;ring.angle=[1.8,-1.25,2.65][i];ring.velocity=0;ring.dwell=0;ring.glow=0;});
  if(name==='play'||name==='end'){
    world.rings.forEach((ring,i)=>{if(i<2||name==='end'){ring.settled=true;ring.angle=0;ring.glow=0.38;}});
    world.selected=2;world.rings[2].angle=name==='end'?0:0.35;world.elapsed=42;world.dim=name==='end'?0.78:0.53;
    if(name==='end'){world.phase='breathing';world.breath=6.05;}
  }
  return world;
}
