// Quiet original sine synthesis. Only the Sound button may create the audio context.
import { AUDIO } from './config.js';
import { breathingCue } from './world.js';

export function createQuietAudio(silent = false) {
  let context, master, pad, breath, breathVoice;
  let enabled = false, settled = 0, soundLevel = 0;
  function initialize() {
    if (context || silent) return Boolean(context);
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    try {
      context = new AudioContext();
      master = context.createGain(); master.gain.value = 0; master.connect(context.destination);
      pad = context.createGain(); pad.gain.value = AUDIO.pad; pad.connect(master);
      [130.81, 196.21, 261.45].forEach((frequency, i) => {
        const voice = context.createOscillator(), gain = context.createGain();
        voice.type = 'sine'; voice.frequency.value = frequency; voice.detune.value = [-3, 2, 1][i];
        gain.gain.value = 0.22 / (i + 1); voice.connect(gain); gain.connect(pad); voice.start();
      });
      breath = context.createGain(); breath.gain.value = 0; breath.connect(master);
      breathVoice = context.createOscillator(); breathVoice.type = 'sine'; breathVoice.frequency.value = 174.61;
      breathVoice.connect(breath); breathVoice.start();
      return true;
    } catch { context = undefined; return false; }
  }
  function chime(index) {
    if (!context || !enabled) return;
    const now = context.currentTime;
    const voice = context.createOscillator(), envelope = context.createGain();
    voice.type = 'sine'; voice.frequency.value = [261.63, 293.66, 349.23][index];
    envelope.gain.setValueAtTime(0, now);
    envelope.gain.linearRampToValueAtTime(AUDIO.chime, now + 0.3);
    envelope.gain.exponentialRampToValueAtTime(0.00001, now + 3.8);
    voice.connect(envelope); envelope.connect(master); voice.start(now); voice.stop(now + 4);
    voice.onended = () => { voice.disconnect(); envelope.disconnect(); };
  }
  function mute() {
    enabled = false;
    if (context) master.gain.setTargetAtTime(0, context.currentTime, 0.4);
    return false;
  }
  function toggle() {
    if (enabled) return mute();
    if (silent || !initialize()) return false;
    enabled = true; context.resume().catch(mute); return true;
  }
  function update(state) {
    const count = state.settled.filter(Boolean).length;
    const active = enabled && !document.hidden && !state.paused && state.phase !== 'rest';
    if (context) {
      const now = context.currentTime;
      soundLevel = active ? (1 - state.dim) ** 2 : 0;
      master.gain.setTargetAtTime(soundLevel, now, AUDIO.fade);
      if (active && count > settled) chime(Math.max(0, count - 1));
      const cue = breathingCue(state);
      breath.gain.setTargetAtTime(active && state.phase === 'breathing' ? AUDIO.breath * (0.25 + cue.amount * 0.75) : 0, now, 0.7);
      breathVoice.frequency.setTargetAtTime(164.81 + cue.amount * 9.8, now, 1);
      pad.gain.setTargetAtTime(state.phase === 'breathing' ? AUDIO.pad * 0.45 : AUDIO.pad, now, 2);
    }
    settled = count;
  }
  return { toggle, mute, update };
}
