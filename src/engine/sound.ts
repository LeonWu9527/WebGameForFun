/**
 * 輕量 8-bit 復古 Web Audio 音效（預設靜音，保護上班隱私！）
 */
class RetroSound {
  private ctx: AudioContext | null = null;
  public enabled = false;

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    return this.ctx;
  }

  private beep(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.06) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  click() {
    this.beep(520, 0.04, 'square', 0.04);
  }

  panelFlip() {
    this.beep(330, 0.05, 'triangle', 0.05);
    setTimeout(() => this.beep(440, 0.06, 'triangle', 0.04), 45);
  }

  launch() {
    this.beep(220, 0.08, 'sawtooth', 0.05);
    setTimeout(() => this.beep(330, 0.09, 'sawtooth', 0.05), 80);
    setTimeout(() => this.beep(554, 0.16, 'square', 0.05), 170);
  }

  loot() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      setTimeout(() => this.beep(n, 0.1, 'square', 0.05), i * 75);
    });
  }

  danger() {
    this.beep(160, 0.16, 'sawtooth', 0.06);
    setTimeout(() => this.beep(120, 0.22, 'sawtooth', 0.06), 140);
  }
}

export const sfx = new RetroSound();
