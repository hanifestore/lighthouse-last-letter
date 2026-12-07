// Original sounds, made on the spot with the Web Audio API: no audio files, no network.
// A soft click for a look, a two-note chime for a puzzle step, a warm little chord when
// the lamp lights. Everything is guarded: if audio is unavailable, the game stays silent
// and keeps playing.
export function createSound() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, start, length, type, gainValue) {
    const audio = ensure();
    if (!audio) return;
    try {
      if (audio.state === 'suspended') void audio.resume();
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, audio.currentTime + start);
      gain.gain.linearRampToValueAtTime(gainValue, audio.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + length);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(audio.currentTime + start);
      osc.stop(audio.currentTime + start + length + 0.05);
    } catch {
      // A failed note is not a failed game.
    }
  }

  return {
    click() { tone(520, 0, 0.12, 'sine', 0.08); },
    chime() { tone(660, 0, 0.3, 'sine', 0.1); tone(880, 0.12, 0.4, 'sine', 0.09); },
    win() {
      tone(523, 0, 0.6, 'triangle', 0.1);
      tone(659, 0.1, 0.6, 'triangle', 0.09);
      tone(784, 0.2, 0.9, 'triangle', 0.1);
    },
  };
}
