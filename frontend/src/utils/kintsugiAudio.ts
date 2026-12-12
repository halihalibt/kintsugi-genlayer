import type { SeverityRating } from "../config/kintsugi";

// Eastern pentatonic porcelain bell & molten gold shimmer synthesis (muted by default)
const PENTATONIC_HZ = [329.63, 392.0, 440.0, 523.25, 659.25];

class KintsugiAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private lastTapMs = 0;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      const ctx = this.ensureContext();
      if (ctx) {
        // Warm resonant celadon porcelain chime
        this.playBell(ctx, 523.25, 0.024, 1.35, 0);
        this.playBell(ctx, 783.99, 0.014, 1.5, 0.07);
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private playBell(
    ctx: AudioContext,
    freq: number,
    peakGain: number,
    duration: number,
    delay = 0,
    type: OscillatorType = "sine"
  ): void {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2.756, now); // ceramic harmonic partial

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.exponentialRampToValueAtTime(peakGain * 0.22, now + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration * 0.5 + 0.05);
  }

  public playPorcelainTap(index = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTapMs < 110) return;
    this.lastTapMs = nowMs;
    const hz = PENTATONIC_HZ[Math.abs(index) % PENTATONIC_HZ.length];
    this.playBell(ctx, hz * 1.5, 0.018, 0.72, 0);
  }

  public playBrassLeverClack(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Mechanical brass detent clack + low kiln resonance
    this.playBell(ctx, 196.0, 0.04, 0.32, 0, "triangle");
    this.playBell(ctx, 880.0, 0.016, 0.25, 0.025, "sine");
  }

  public playGoldPourStep(step = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const hz = PENTATONIC_HZ[step % PENTATONIC_HZ.length];
    this.playBell(ctx, hz, 0.02, 0.95, 0);
    this.playBell(ctx, hz * 2, 0.009, 0.85, 0.06);
  }

  public playSealComplete(severity: SeverityRating): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (severity === "REJECTED") {
      this.playBell(ctx, 220, 0.032, 0.6, 0, "triangle");
      this.playBell(ctx, 207.65, 0.024, 0.8, 0.08, "sine");
      return;
    }
    // Luminous gold-cooled pentatonic cascade
    const notes =
      severity === "CRITICAL"
        ? [329.63, 392.0, 493.88, 659.25, 783.99]
        : [329.63, 440.0, 523.25, 659.25];
    notes.forEach((hz, i) => {
      this.playBell(ctx, hz, 0.024 - i * 0.002, 1.45, i * 0.085);
    });
  }
}

export const kintsugiAudio = new KintsugiAudioEngine();
