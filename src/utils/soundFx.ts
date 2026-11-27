import { RarityTier } from '../types/hockey';

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playFoilRip() {
    const ctx = this.getContext();
    if (!ctx) return;

    const duration = 0.28;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(5200, ctx.currentTime + duration);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  public playCardFlip(rarity: RarityTier) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Subtle paper snap
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.07);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);

    // Hit shimmer / goal chime for higher rarities
    if (rarity === 'Young Ice RC' || rarity === 'Ice Refractor') {
      this.playChord([523.25, 659.25, 783.99], 0.25, 0.08);
    } else if (rarity === 'Jersey Relic') {
      this.playChord([440, 554.37, 659.25, 880], 0.35, 0.1);
    } else if (rarity === 'Patch Auto' || rarity === 'Black Shield 1/1') {
      this.playChord([293.66, 440, 587.33, 880, 1174.66], 0.55, 0.13);
    }
  }

  private playChord(freqs: number[], duration: number, volume: number) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.035);
      gain.gain.setValueAtTime(0.001, now + idx * 0.035);
      gain.gain.linearRampToValueAtTime(volume, now + idx * 0.035 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.035 + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.035);
      osc.stop(now + idx * 0.035 + duration + 0.02);
    });
  }

  public playCoinChime() {
    this.playChord([880, 1174.66], 0.2, 0.09);
  }

  public playPackBuy() {
    this.playChord([392, 523.25], 0.16, 0.08);
  }
}

export const soundFx = new SoundEngine();
