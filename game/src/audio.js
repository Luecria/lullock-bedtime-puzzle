export function createAudio(silent=false){
  let context,master,pad,enabled=false;
  function initialize(){
    if(context||silent)return;
    context=new (window.AudioContext||window.webkitAudioContext)();
    master=context.createGain();master.gain.value=0;master.connect(context.destination);
    pad=context.createGain();pad.gain.value=0.065;pad.connect(master);
    [73.42,110.16,146.93,220.1].forEach((frequency,i)=>{
      const tone=context.createOscillator(),gain=context.createGain();tone.type='sine';tone.frequency.value=frequency;tone.detune.value=[-4,3,-2,2][i];gain.gain.value=0.16/(i+1);tone.connect(gain);gain.connect(pad);tone.start();
    });
  }
  return {
    toggle(){if(silent)return false;initialize();enabled=!enabled;context.resume();master.gain.setTargetAtTime(enabled?0.7:0,context.currentTime,1);return enabled;},
    update(dim,hidden=false){if(context)master.gain.setTargetAtTime(enabled&&!hidden?0.7*(1-dim)* (1-dim):0,context.currentTime,2);},
    chime(){if(!enabled||!context||silent)return;const now=context.currentTime;
      [440,660,880].forEach((frequency,i)=>{const tone=context.createOscillator(),gain=context.createGain();tone.frequency.value=frequency;tone.connect(gain);gain.connect(master);gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(0.016/(i+1),now+0.08);gain.gain.exponentialRampToValueAtTime(0.0001,now+3.5);tone.start(now);tone.stop(now+4);});
    }
  };
}
