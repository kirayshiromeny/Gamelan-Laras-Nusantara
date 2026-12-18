import type { InstrumentType } from '../data/gamelanData';

class GamelanAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private activeVoices: Array<{ stopAt: number; gain: GainNode }> = [];
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.2, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.82, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;

      // Subtle pendopo acoustic room reflection (short stereo-like delay network)
      const roomDelay = this.ctx.createDelay(0.5);
      roomDelay.delayTime.setValueAtTime(0.042, this.ctx.currentTime);
      const roomFilter = this.ctx.createBiquadFilter();
      roomFilter.type = 'lowpass';
      roomFilter.frequency.setValueAtTime(2100, this.ctx.currentTime);
      const roomGain = this.ctx.createGain();
      roomGain.gain.setValueAtTime(0.18, this.ctx.currentTime);

      this.masterGain.connect(compressor);
      this.masterGain.connect(roomDelay);
      roomDelay.connect(roomFilter);
      roomFilter.connect(roomGain);
      roomGain.connect(compressor);

      compressor.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.noiseBuffer = this.createStrikeNoiseBuffer(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private createStrikeNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.06);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.008));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    return buffer;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public setMasterVolume(level: number): void {
    const ctx = this.ensureContext();
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, level)), ctx.currentTime, 0.02);
    }
  }

  public dampAll(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.activeVoices = this.activeVoices.filter((voice) => {
      if (voice.stopAt > now) {
        try {
          voice.gain.gain.cancelScheduledValues(now);
          voice.gain.gain.setValueAtTime(Math.max(voice.gain.gain.value, 0.0001), now);
          voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        } catch {
          // Ignore already stopped nodes
        }
      }
      return false;
    });
  }

  public playNote(instrument: InstrumentType, freqHz: number, velocity = 0.85): void {
    if (instrument === 'saron') {
      this.playSaron(freqHz, velocity);
    } else {
      this.playBonang(freqHz, velocity);
    }
  }

  public playSaron(freqHz: number, velocity = 0.85): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const duration = 2.3;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(0.55 * velocity, now + 0.004);
    voiceGain.gain.exponentialRampToValueAtTime(0.16 * velocity, now + 0.45);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    voiceGain.connect(this.masterGain);

    // Paired bronze oscillators producing authentic Javanese "ombak" beating (~2.5 Hz)
    const oscPrimary = ctx.createOscillator();
    oscPrimary.type = 'sine';
    oscPrimary.frequency.setValueAtTime(freqHz, now);

    const oscOmbak = ctx.createOscillator();
    oscOmbak.type = 'triangle';
    oscOmbak.frequency.setValueAtTime(freqHz + 2.4, now);

    const ombakGain = ctx.createGain();
    ombakGain.gain.setValueAtTime(0.24, now);
    ombakGain.gain.exponentialRampToValueAtTime(0.06, now + 1.4);

    // Bar percussion inharmonic partials (2.756x and 5.404x) for metallic bronze timbre
    const partial1 = ctx.createOscillator();
    partial1.type = 'sine';
    partial1.frequency.setValueAtTime(freqHz * 2.756, now);
    const p1Gain = ctx.createGain();
    p1Gain.gain.setValueAtTime(0.28 * velocity, now);
    p1Gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    const partial2 = ctx.createOscillator();
    partial2.type = 'sine';
    partial2.frequency.setValueAtTime(freqHz * 5.404, now);
    const p2Gain = ctx.createGain();
    p2Gain.gain.setValueAtTime(0.12 * velocity, now);
    p2Gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    // Wooden mallet (tabuh) attack transient
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(Math.min(3400, freqHz * 4.5), now);
      bandpass.Q.setValueAtTime(2.5, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.32 * velocity, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      noise.connect(bandpass);
      bandpass.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.05);
    }

    oscPrimary.connect(voiceGain);
    oscOmbak.connect(ombakGain);
    ombakGain.connect(voiceGain);

    partial1.connect(p1Gain);
    p1Gain.connect(this.masterGain);

    partial2.connect(p2Gain);
    p2Gain.connect(this.masterGain);

    oscPrimary.start(now);
    oscOmbak.start(now);
    partial1.start(now);
    partial2.start(now);

    oscPrimary.stop(now + duration + 0.05);
    oscOmbak.stop(now + duration + 0.05);
    partial1.stop(now + 0.6);
    partial2.stop(now + 0.22);

    this.registerVoice(now + duration, voiceGain);
  }

  public playBonang(freqHz: number, velocity = 0.85): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const duration = 2.7;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(0.52 * velocity, now + 0.012);
    voiceGain.gain.exponentialRampToValueAtTime(0.18 * velocity, now + 0.65);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    voiceGain.connect(this.masterGain);

    // Kettle pencon warm bloom pitch envelope + octave shimmer
    const oscFund = ctx.createOscillator();
    oscFund.type = 'sine';
    oscFund.frequency.setValueAtTime(freqHz * 1.012, now);
    oscFund.frequency.exponentialRampToValueAtTime(freqHz, now + 0.035);

    const oscBeat = ctx.createOscillator();
    oscBeat.type = 'sine';
    oscBeat.frequency.setValueAtTime(freqHz + 1.8, now);
    const beatGain = ctx.createGain();
    beatGain.gain.setValueAtTime(0.28, now);

    // Kettle harmonics (2.0x octave + 2.98x + 4.04x bell shimmer)
    const harm2 = ctx.createOscillator();
    harm2.type = 'sine';
    harm2.frequency.setValueAtTime(freqHz * 2.0, now);
    const h2Gain = ctx.createGain();
    h2Gain.gain.setValueAtTime(0.22 * velocity, now);
    h2Gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    const harm3 = ctx.createOscillator();
    harm3.type = 'sine';
    harm3.frequency.setValueAtTime(freqHz * 2.98, now);
    const h3Gain = ctx.createGain();
    h3Gain.gain.setValueAtTime(0.14 * velocity, now);
    h3Gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    // Padded cord mallet thump
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(950, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.22 * velocity, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      noise.connect(lp);
      lp.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.055);
    }

    oscFund.connect(voiceGain);
    oscBeat.connect(beatGain);
    beatGain.connect(voiceGain);

    harm2.connect(h2Gain);
    h2Gain.connect(this.masterGain);

    harm3.connect(h3Gain);
    h3Gain.connect(this.masterGain);

    oscFund.start(now);
    oscBeat.start(now);
    harm2.start(now);
    harm3.start(now);

    oscFund.stop(now + duration + 0.05);
    oscBeat.stop(now + duration + 0.05);
    harm2.stop(now + 1.15);
    harm3.stop(now + 0.5);

    this.registerVoice(now + duration, voiceGain);
  }

  public playGong(velocity = 0.9): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const duration = 5.4;

    const gongGain = ctx.createGain();
    gongGain.gain.setValueAtTime(0.0001, now);
    gongGain.gain.linearRampToValueAtTime(0.68 * velocity, now + 0.08);
    gongGain.gain.exponentialRampToValueAtTime(0.25 * velocity, now + 1.4);
    gongGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    // Classic Gong Ageng slow "ombak" amplitude undulation (~2.1 Hz)
    const ombakLfo = ctx.createOscillator();
    ombakLfo.type = 'sine';
    ombakLfo.frequency.setValueAtTime(2.1, now);
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(0.18, now);
    ombakLfo.connect(lfoDepth);
    lfoDepth.connect(gongGain.gain);

    gongGain.connect(this.masterGain);

    const partials = [
      { freq: 64, type: 'sine' as OscillatorType, amp: 0.72 },
      { freq: 96, type: 'sine' as OscillatorType, amp: 0.34 },
      { freq: 128, type: 'triangle' as OscillatorType, amp: 0.25 },
      { freq: 194, type: 'sine' as OscillatorType, amp: 0.14 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      osc.type = p.type;
      osc.frequency.setValueAtTime(p.freq * 1.01, now);
      osc.frequency.exponentialRampToValueAtTime(p.freq, now + 0.25);

      const pGain = ctx.createGain();
      pGain.gain.setValueAtTime(p.amp, now);
      osc.connect(pGain);
      pGain.connect(gongGain);

      osc.start(now);
      osc.stop(now + duration + 0.1);
    });

    ombakLfo.start(now);
    ombakLfo.stop(now + duration + 0.1);

    this.registerVoice(now + duration, gongGain);
  }

  private registerVoice(stopAt: number, gain: GainNode): void {
    const now = this.ctx?.currentTime ?? 0;
    this.activeVoices = this.activeVoices.filter((v) => v.stopAt > now);
    this.activeVoices.push({ stopAt, gain });
  }
}

export const gamelanAudio = new GamelanAudioEngine();
