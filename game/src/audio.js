// audio.js — every sound the game makes, synthesised with WebAudio.
// One job: small named sounds from oscillators and noise, no audio files.
// The context starts on the first user gesture; nothing plays before it.

/** A tiny synth: blips, creaks, pours and the beacon chime. */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  /** Create the context on a user gesture; safe to call any time. */
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    } catch (err) {
      this.ctx = null;
    }
  }

  /** A short tone: frequency, seconds, shape and volume. */
  tone(freq, seconds, type, volume, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  /** A soft burst of filtered noise, for creaks and pours. */
  noise(seconds, filterFreq, volume, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t0);
  }

  /** Play a named sound. Unknown names are silent. */
  play(name) {
    if (!this.ctx || this.muted) return;
    switch (name) {
      case 'blip':
        this.tone(660, 0.09, 'sine', 0.12);
        break;
      case 'chime':
        this.tone(880, 0.35, 'sine', 0.14);
        this.tone(1318, 0.5, 'sine', 0.1, 0.09);
        break;
      case 'thunk':
        this.tone(140, 0.16, 'triangle', 0.2);
        this.noise(0.08, 400, 0.1);
        break;
      case 'creak':
        this.noise(0.5, 300, 0.12);
        this.tone(180, 0.4, 'sawtooth', 0.03);
        break;
      case 'pour':
        this.noise(0.7, 900, 0.1);
        this.tone(520, 0.2, 'sine', 0.05, 0.1);
        break;
      case 'beacon':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.8, 'sine', 0.12, i * 0.13));
        break;
      default:
        break;
    }
  }
}
