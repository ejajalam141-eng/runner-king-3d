// RUNNER KING 3D - Procedural Web Audio SFX & Music Engine
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.beatIndex = 0;
    this.isPlayingMusic = false;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.7;
    this.masterGain.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxEnabled ? 0.85 : 0;
    this.sfxGain.connect(this.masterGain);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicEnabled ? 0.28 : 0;
    this.musicGain.connect(this.masterGain);
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.85 : 0, this.ctx.currentTime, 0.03);
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(enabled ? 0.28 : 0, this.ctx.currentTime, 0.05);
    }
    if (!enabled) {
      this.stopMusic();
    } else if (this.isPlayingMusic) {
      this.startMusic();
    }
  }

  playTone(freq, duration, type = 'sine', volume = 0.25, slideTo = null, destination = null) {
    if (!this.ctx || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + duration);
    }
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(destination || this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  playNoise(duration, volume = 0.2, filterFreq = 800) {
    if (!this.ctx || !this.sfxEnabled) return;
    const sampleRate = this.ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    const t = this.ctx.currentTime;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(t);
  }

  playLaneSwitch() {
    this.playTone(260, 0.09, 'triangle', 0.16, 420);
  }

  playJump() {
    this.playTone(240, 0.18, 'sine', 0.25, 580);
    this.playTone(320, 0.12, 'triangle', 0.12, 640);
  }

  playDoubleJump() {
    this.playTone(380, 0.14, 'sine', 0.24, 820);
    this.playTone(540, 0.2, 'triangle', 0.18, 980);
  }

  playSlide() {
    this.playNoise(0.22, 0.22, 950);
    this.playTone(220, 0.16, 'sawtooth', 0.06, 110);
  }

  playCoin(combo = 0) {
    const pitchBoost = Math.min(combo * 24, 240);
    this.playTone(980 + pitchBoost, 0.08, 'sine', 0.2);
    setTimeout(() => {
      this.playTone(1320 + pitchBoost, 0.12, 'sine', 0.18);
    }, 45);
  }

  playDiamond() {
    this.playTone(880, 0.1, 'triangle', 0.24);
    setTimeout(() => this.playTone(1174, 0.12, 'sine', 0.24), 55);
    setTimeout(() => this.playTone(1568, 0.18, 'sine', 0.26), 115);
    setTimeout(() => this.playTone(2093, 0.25, 'sine', 0.2), 180);
  }

  playStumble() {
    this.playNoise(0.2, 0.32, 320);
    this.playTone(160, 0.22, 'sawtooth', 0.22, 65);
  }

  playCrash() {
    this.playNoise(0.45, 0.45, 220);
    this.playTone(140, 0.4, 'sawtooth', 0.3, 40);
    this.playTone(90, 0.5, 'square', 0.2, 30);
  }

  playSiren() {
    if (!this.ctx || !this.sfxEnabled) return;
    this.playTone(660, 0.22, 'sine', 0.1, 880);
    setTimeout(() => {
      this.playTone(880, 0.22, 'sine', 0.1, 660);
    }, 230);
  }

  playButton() {
    this.playTone(520, 0.07, 'triangle', 0.18, 700);
  }

  startMusic() {
    this.isPlayingMusic = true;
    if (!this.musicEnabled || !this.ctx) return;
    if (this.musicTimer) return;
    // Upbeat arcade runner loop at ~136 BPM (eighth notes = 220ms)
    const bassLine = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    const leadLine = [440, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25, 440, 0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25];

    this.musicTimer = setInterval(() => {
      if (!this.ctx || !this.musicEnabled || !this.isPlayingMusic || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const step = this.beatIndex % 16;

      // Kick drum on 0, 4, 8, 12
      if (step % 4 === 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, t);
        osc.frequency.exponentialRampToValueAtTime(38, t + 0.12);
        gain.gain.setValueAtTime(0.45, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.15);
      }

      // Hi-hat on odd steps
      if (step % 2 === 1) {
        const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.04), this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 6000;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        src.start(t);
      }

      // Bassline
      if (step % 2 === 0) {
        const bFreq = bassLine[(step / 2) % bassLine.length];
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(bFreq, t);
        gain.gain.setValueAtTime(0.26, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.2);
      }

      // Lead melody
      const lFreq = leadLine[step];
      if (lFreq > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1800;
        osc.frequency.setValueAtTime(lFreq, t);
        gain.gain.setValueAtTime(0.07, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.17);
      }

      this.beatIndex++;
    }, 215);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

window.soundEngine = new SoundEngine();
