// Turkey Run — SoundEngine: every sound is synthesized with WebAudio.
// No audio files are loaded; the music is a small cheerful autumn loop.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.master = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  // A short oscillator blip with a pitch slide and a volume envelope.
  blip(freqFrom, freqTo, duration, type = 'sine', volume = 0.25, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqFrom), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  noiseBurst(duration, volume = 0.2, delay = 0, lowpass = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  gobble() {
    // The turkey's signature sound: three quick descending gobbles.
    this.blip(420, 180, 0.09, 'sawtooth', 0.16);
    this.blip(380, 160, 0.09, 'sawtooth', 0.16, 0.1);
    this.blip(520, 240, 0.12, 'sawtooth', 0.18, 0.2);
  }

  jump() { this.blip(280, 620, 0.16, 'square', 0.12); }
  land() { this.noiseBurst(0.08, 0.14, 0, 500); }
  corn() { this.blip(880, 880, 0.07, 'sine', 0.2); this.blip(1320, 1320, 0.1, 'sine', 0.18, 0.07); }
  feather() { this.blip(660, 990, 0.14, 'triangle', 0.2); this.blip(990, 1320, 0.14, 'triangle', 0.16, 0.1); }
  thud() { this.noiseBurst(0.18, 0.3, 0, 700); this.blip(140, 60, 0.2, 'sine', 0.3); }
  knifeWhoosh() { this.noiseBurst(0.16, 0.12, 0, 3200); }
  farmerStep() { this.noiseBurst(0.06, 0.1, 0, 400); }
  click() { this.blip(700, 500, 0.05, 'square', 0.1); }

  caughtSting() {
    // Sad trombone-ish descent: the farmer got his dinner.
    const notes = [392, 370, 349, 311];
    notes.forEach((f, i) => this.blip(f, f * 0.97, 0.34, 'sawtooth', 0.16, i * 0.32));
  }

  escapeFanfare() {
    // Bright rising arpeggio: freedom tastes sweet.
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((f, i) => this.blip(f, f, 0.22, 'triangle', 0.2, i * 0.12));
    this.blip(1047, 1047, 0.5, 'triangle', 0.14, 0.62);
  }

  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    // A bouncy 8-step loop in C major pentatonic, soft triangle plucks.
    const melody = [523, 659, 784, 659, 880, 784, 659, 587];
    const bass = [131, 131, 175, 175, 196, 175, 131, 98];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const i = this.musicStep % 8;
      this.blip(melody[i], melody[i], 0.18, 'triangle', 0.07);
      if (i % 2 === 0) this.blip(bass[i], bass[i], 0.3, 'sine', 0.09);
      this.musicStep++;
    }, 210);
  }

  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
}
