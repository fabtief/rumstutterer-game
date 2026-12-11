import { store } from './storage';

type Sound = 'blip' | 'ok' | 'err' | 'success' | 'tool' | 'horn' | 'jump' | 'freeze' | 'door' | 'talk' | 'kick' | 'hat' | 'power';

/** Minimaler Synth-Sound ohne Audiodateien (Web Audio). Stummschaltbar, Zustand wird gespeichert. */
class SfxEngine {
  private ctx: AudioContext | null = null;
  muted = store.get('rumstutterer.muted') === '1';

  setMuted(m: boolean): void {
    this.muted = m;
    store.set('rumstutterer.muted', m ? '1' : '0');
  }

  private ensure(): AudioContext | null {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, slideTo?: number): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  play(s: Sound): void {
    if (this.muted) return;
    switch (s) {
      case 'blip': this.tone(660, 0.06, 'square', 0.05); break;
      case 'ok': this.tone(520, 0.08, 'square', 0.06); this.tone(780, 0.1, 'square', 0.06, 0.08); break;
      case 'err': this.tone(220, 0.18, 'sawtooth', 0.07); this.tone(150, 0.25, 'sawtooth', 0.07, 0.14); break;
      case 'tool': this.tone(400, 0.12, 'triangle', 0.08, 0, 900); break;
      case 'jump': this.tone(300, 0.12, 'square', 0.04, 0, 600); break;
      case 'freeze': this.tone(900, 0.4, 'square', 0.05, 0, 90); break;
      case 'horn': this.tone(330, 0.35, 'sawtooth', 0.05); this.tone(330, 0.35, 'sawtooth', 0.05, 0.45); break;
      case 'door': this.tone(180, 0.25, 'triangle', 0.05, 0, 120); break;
      case 'talk': [0, 0.09, 0.18].forEach((d) => this.tone(240 + Math.random() * 120, 0.06, 'square', 0.035, d)); break;
      case 'kick': this.tone(110, 0.12, 'sine', 0.12, 0, 45); break;
      case 'hat': this.tone(6000, 0.03, 'square', 0.012); break;
      case 'power': [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'square', 0.06, i * 0.07)); break;
      case 'success':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'square', 0.07, i * 0.1));
        break;
    }
  }
}

export const Sfx = new SfxEngine();

/** Kurze Vibration auf Handys (wird ignoriert, wo nicht unterstützt). */
export function buzz(ms: number | number[] = 30): void {
  if (Sfx.muted) return;
  try { navigator.vibrate?.(ms); } catch { /* ignorieren */ }
}
