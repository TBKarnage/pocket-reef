class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public unlock(): void {
    if (!this.enabled) return;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // Ignore audio errors in restricted sandboxes
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0,
  ): void {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors
    }
  }

  public playPlop(): void {
    this.playTone(360, 620, 0.11, 'sine', 0.1);
  }

  public playBubble(): void {
    this.playTone(480, 960, 0.09, 'sine', 0.07);
  }

  public playSplash(): void {
    this.playTone(290, 520, 0.13, 'triangle', 0.09);
    this.playTone(540, 320, 0.1, 'sine', 0.06, 0.05);
  }

  public playBreed(): void {
    this.playTone(523.25, 523.25, 0.14, 'sine', 0.1, 0);
    this.playTone(659.25, 659.25, 0.14, 'sine', 0.1, 0.09);
    this.playTone(783.99, 880, 0.22, 'triangle', 0.11, 0.18);
  }

  public playCoin(): void {
    this.playTone(987.77, 987.77, 0.08, 'triangle', 0.11, 0);
    this.playTone(1318.51, 1318.51, 0.24, 'triangle', 0.12, 0.07);
  }

  public playMagicFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.01, 0.26, 'triangle', 0.12, idx * 0.09);
    });
  }

  public playClick(): void {
    this.playTone(640, 500, 0.05, 'sine', 0.06);
  }

  public playError(): void {
    this.playTone(220, 160, 0.15, 'sawtooth', 0.06);
  }
}

export const soundEngine = new SoundEngine();
