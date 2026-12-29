// Web Audio procedural music engine + custom MP3/WAV upload + MediaRecorder stream output

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.streamDest = null;
    this.schedulerId = null;
    this.isPlaying = false;
    this.trackId = 'lofi';
    this.volume = 0.22;
    this.muted = false;
    this.step = 0;

    // Custom uploaded track
    this.customBuffer = null;
    this.customFileName = '';
    this.customSource = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
      if (this.ctx.createMediaStreamDestination) {
        this.streamDest = this.ctx.createMediaStreamDestination();
        this.masterGain.connect(this.streamDest);
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  getAudioStream() {
    this.ensureContext();
    return this.streamDest ? this.streamDest.stream : null;
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, Number(vol) || 0));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }

  setTrack(trackId) {
    const changed = this.trackId !== trackId;
    this.trackId = trackId;
    if (changed && this.isPlaying) {
      this.stop();
      this.start(trackId);
    }
  }

  async loadCustomFile(file) {
    const ctx = this.ensureContext();
    if (!ctx || !file) return false;
    const arrayBuf = await file.arrayBuffer();
    this.customBuffer = await ctx.decodeAudioData(arrayBuf);
    this.customFileName = file.name;
    this.trackId = 'custom';
    return true;
  }

  start(trackId = this.trackId) {
    this.trackId = trackId;
    if (trackId === 'none') {
      this.stop();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stop();
    this.isPlaying = true;
    this.step = 0;

    if (trackId === 'custom' && this.customBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.customBuffer;
      src.loop = true;
      src.connect(this.masterGain);
      src.start(0);
      this.customSource = src;
      return;
    }

    const tempos = {
      lofi: 420,
      corporate: 280,
      acoustic: 360,
      cyber: 240,
      ambient: 950,
    };
    const interval = tempos[trackId] || 420;

    const tick = () => {
      if (!this.isPlaying) return;
      this.playStep(this.trackId, this.step);
      this.step = (this.step + 1) % 16;
    };

    tick();
    this.schedulerId = window.setInterval(tick, interval);
  }

  stop() {
    this.isPlaying = false;
    if (this.schedulerId) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.customSource) {
      try {
        this.customSource.stop();
      } catch {}
      this.customSource.disconnect();
      this.customSource = null;
    }
  }

  playStep(track, step) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    if (track === 'lofi') {
      const chords = [
        [220, 261.6, 329.6, 392.0], // Am7
        [174.6, 220, 261.6, 329.6], // Fmaj7
        [196.0, 246.9, 293.7, 392.0], // G6
        [164.8, 220, 261.6, 329.6], // Am/E
      ];
      if (step % 4 === 0) {
        const chord = chords[Math.floor(step / 4) % chords.length];
        chord.forEach((f) => this.tone(f, 'triangle', now, 1.45, 0.08));
      }
      if (step % 2 === 0) this.kick(now, 0.22);
      if (step % 4 === 2) this.hat(now, 0.05);
      const melody = [523.2, 0, 493.8, 440, 0, 392, 440, 0];
      const mf = melody[step % melody.length];
      if (mf) this.tone(mf, 'sine', now, 0.32, 0.09);
    } else if (track === 'corporate') {
      const bass = [130.8, 130.8, 146.8, 164.8, 174.6, 174.6, 196.0, 146.8];
      if (step % 2 === 0) this.tone(bass[(step / 2) % bass.length], 'sawtooth', now, 0.2, 0.055, 650);
      const arp = [523.2, 659.2, 783.9, 659.2];
      this.tone(arp[step % arp.length], 'sine', now, 0.16, 0.075);
      if (step % 4 === 0) this.kick(now, 0.18);
      if (step % 2 === 1) this.hat(now, 0.045);
    } else if (track === 'acoustic') {
      const pattern = [
        [261.6, 329.6, 392.0, 523.2],
        [196.0, 246.9, 293.7, 392.0],
        [220.0, 261.6, 329.6, 440.0],
        [174.6, 220.0, 261.6, 349.2],
      ];
      const ch = pattern[Math.floor(step / 4) % pattern.length];
      this.tone(ch[step % 4], 'triangle', now, 0.52, 0.14);
      if (step % 4 === 0) this.tone(ch[0] * 0.5, 'sine', now, 0.9, 0.14);
    } else if (track === 'cyber') {
      const bass = [65.4, 65.4, 77.8, 65.4, 87.3, 65.4, 98.0, 77.8];
      this.tone(bass[step % bass.length], 'sawtooth', now, 0.19, 0.09, 420);
      if (step % 4 === 0) this.kick(now, 0.28);
      if (step % 4 === 2) this.hat(now, 0.08);
      if (step % 2 === 0) {
        const lead = [261.6, 311.1, 392.0, 466.2, 392.0, 311.1];
        this.tone(lead[(step / 2) % lead.length], 'square', now, 0.14, 0.032, 1200);
      }
    } else if (track === 'ambient') {
      const pads = [
        [220, 261.6, 329.6],
        [196, 246.9, 293.7],
        [174.6, 220, 329.6],
        [164.8, 246.9, 329.6],
      ];
      const chord = pads[step % pads.length];
      chord.forEach((f) => this.tone(f, 'sine', now, 2.2, 0.075));
    }
  }

  tone(freq, type, startTime, duration, peak, lpFreq = 0) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peak, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    if (lpFreq > 0) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lpFreq;
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  kick(startTime, peak) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(125, startTime);
    osc.frequency.exponentialRampToValueAtTime(38, startTime + 0.14);
    gain.gain.setValueAtTime(peak, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + 0.2);
  }

  hat(startTime, peak) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * 0.04);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6500;
    const gain = ctx.createGain();
    gain.gain.value = peak;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(startTime);
  }
}

export const audioEngine = new AudioEngine();
