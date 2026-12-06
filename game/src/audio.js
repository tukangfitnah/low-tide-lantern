// Procedural sound: every effect is synthesised with WebAudio, no audio files.
// Audio starts only after the player's first gesture (browser autoplay policy);
// M toggles mute. A silent stub keeps the game quiet in headless screenshots.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(gain || 0.08, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  }

  function noise(dur, gain, low) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low || 1200;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain || 0.1, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start();
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    click() {
      tone(620, 0.06, 'triangle', 0.05);
    },
    step() {
      tone(180, 0.05, 'sine', 0.025);
    },
    pickup() {
      tone(520, 0.09, 'sine', 0.07);
      setTimeout(() => tone(780, 0.12, 'sine', 0.07), 70);
    },
    talk() {
      tone(300, 0.08, 'triangle', 0.05, 360);
    },
    squawk() {
      tone(1400, 0.12, 'sawtooth', 0.05, 900);
      setTimeout(() => tone(1200, 0.1, 'sawtooth', 0.04, 800), 90);
    },
    clank() {
      noise(0.12, 0.12, 900);
      tone(220, 0.15, 'square', 0.05, 140);
    },
    pour() {
      noise(0.35, 0.06, 500);
    },
    strike() {
      noise(0.08, 0.14, 3000);
      tone(1900, 0.1, 'square', 0.04, 900);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sine', 0.08), i * 130));
    },
    lose() {
      [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.07), i * 160));
    },
  };
}
