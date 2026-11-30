// Original, softly faded sine harmonics, generated locally after a user gesture.
export function createQuietAudio() {
  let context, gain, enabled = false;
  function wake() {
    if (!enabled) return;
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context = new Audio(); gain = context.createGain(); gain.gain.value = 0; gain.connect(context.destination);
      for (const [i, frequency] of [130.81, 196, 261.63].entries()) {
        const oscillator = context.createOscillator(), voice = context.createGain();
        oscillator.frequency.value = frequency; voice.gain.value = .22 / (i + 1);
        oscillator.connect(voice); voice.connect(gain); oscillator.start();
      }
    }
    context.resume().catch(() => {});
  }
  return { wake, toggle() { enabled = !enabled; wake(); return enabled; }, update(state) {
    if (!context) return;
    const active = enabled && !document.hidden && !state.paused && state.phase !== 'rest';
    gain.gain.setTargetAtTime(active ? .065 * (1 - state.dim) ** 2 : 0, context.currentTime, 3);
  } };
}
