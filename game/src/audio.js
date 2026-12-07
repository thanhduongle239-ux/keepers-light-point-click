// SoundEngine: every sound in The Keeper's Light is synthesized live with
// WebAudio — no audio files, no network. A tiny helper builds short tones and
// filtered-noise swells, so clicks, pickups, pouring, ignition and the win
// arpeggio all come from code.

export class SoundEngine {
  constructor() {
    this.context = null;
    this.master = null; // one master gain: muting turns the tap down, never the context
    this.muted = false;
  }

  /** Lazily create the AudioContext on the first user gesture. */
  ensure() {
    if (!this.context) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.context = new AC();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') void this.context.resume();
    return this.context;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.context.currentTime, 0.02);
    }
  }

  /** One oscillator tone: frequency, duration, wave shape, peak volume. */
  tone(freq, duration, type = 'sine', volume = 0.12, when = 0, slideTo = null) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(this.master ?? ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  /** Filtered noise: a soft whoosh for pouring oil and lighting the lamp. */
  noise(duration, filterFreq, volume = 0.1, when = 0) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime + when;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter).connect(gain).connect(this.master ?? ctx.destination);
    src.start(t0);
  }

  click() {
    this.tone(880, 0.06, 'triangle', 0.08);
  }

  pickup() {
    this.tone(659, 0.12, 'sine', 0.12);
    this.tone(880, 0.18, 'sine', 0.12, 0.09);
  }

  error() {
    this.tone(150, 0.16, 'square', 0.05);
  }

  pour() {
    this.noise(0.9, 900, 0.12);
    this.tone(320, 0.7, 'sine', 0.04, 0.1, 180);
  }

  ignite() {
    this.noise(0.7, 2400, 0.08);
    this.tone(220, 0.9, 'sawtooth', 0.04, 0, 440);
    this.tone(440, 0.8, 'sine', 0.09, 0.15, 660);
  }

  purr() {
    // A low, warm thrum: two detuned sines pulsing like a cat.
    this.tone(52, 0.9, 'sine', 0.14, 0, 48);
    this.tone(104, 0.9, 'sine', 0.05, 0.1, 96);
  }

  win() {
    // C major arpeggio, climbing: the lamp is lit.
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => this.tone(freq, 0.5, 'sine', 0.13, i * 0.14));
    this.tone(1319, 0.9, 'sine', 0.08, 0.6);
  }
}
