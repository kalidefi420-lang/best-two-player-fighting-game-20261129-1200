// Ember Clash — audio.js
// One clear job: every sound is synthesized live with WebAudio.
// No audio files, no network, no copied music. A tiny chiptune loop
// and per-move effects, all generated from oscillators and noise.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.musicOn = true;
    this.musicTimer = null;
    this.step = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type = 'square', vol = 0.12, slideTo = null, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol = 0.2, filterFreq = 1200, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filt).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  jab() { this.noise(0.06, 0.14, 3000); this.tone(220, 0.06, 'square', 0.07, 110); }
  kick() { this.noise(0.1, 0.2, 1800); this.tone(160, 0.1, 'triangle', 0.12, 70); }
  uppercut() { this.tone(180, 0.22, 'sawtooth', 0.12, 720); this.noise(0.14, 0.16, 2400, 0.05); }
  fireball() { this.tone(520, 0.3, 'sawtooth', 0.09, 130); this.noise(0.25, 0.1, 900); }
  burst() { this.tone(90, 0.5, 'sawtooth', 0.16, 900); this.noise(0.45, 0.22, 700); }
  block() { this.tone(440, 0.07, 'square', 0.08, 330); }
  hit() { this.noise(0.12, 0.24, 900); this.tone(110, 0.14, 'triangle', 0.16, 55); }
  ko() { this.tone(392, 0.16, 'square', 0.14); this.tone(311, 0.16, 'square', 0.14, null, 0.16); this.tone(233, 0.5, 'square', 0.16, null, 0.32); this.noise(0.6, 0.2, 500); }
  round() { this.tone(523, 0.12, 'square', 0.12); this.tone(659, 0.12, 'square', 0.12, null, 0.12); this.tone(784, 0.3, 'square', 0.14, null, 0.24); }
  select() { this.tone(660, 0.08, 'square', 0.1, 880); }

  // A slow lantern-festival loop: pentatonic bass + plucked lead.
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const bass = [110, 0, 98, 0, 130.8, 0, 98, 0, 110, 0, 146.8, 0, 164.8, 130.8, 98, 0];
    const lead = [440, 0, 523, 587, 659, 0, 587, 523, 440, 0, 392, 440, 523, 0, 587, 0];
    this.musicTimer = setInterval(() => {
      if (!this.musicOn || !this.ctx) return;
      const i = this.step % 16;
      if (bass[i]) this.tone(bass[i], 0.42, 'triangle', 0.05);
      if (lead[i]) this.tone(lead[i], 0.2, 'sine', 0.045);
      this.step++;
    }, 230);
  }
}
