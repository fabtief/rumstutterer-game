import { audioContext } from './audio';
import { Sfx } from './Sfx';

/**
 * Kleiner 8-Bit-Musikplayer (Web Audio, keine Audiodateien).
 * Melodien sind eigene Kompositionen. Jede Spur besteht aus Achtelnoten:
 *  - Noten wie 'A4', 'C#5'; '-' = Pause; '~' = vorige Note halten
 *  - Drums: k = Kick, s = Snare, h = Hi-Hat, '-' = nichts
 */
interface Track {
  bpm: number;
  lead: string;
  bass: string;
  drums: string;
  leadWave?: OscillatorType;
}

const TRACKS: Record<string, Track> = {
  // Menü: ruhig, freundlich (C-Dur)
  menu: {
    bpm: 100,
    lead: 'E5 ~ G5 ~ A5 ~ G5 E5  D5 ~ E5 ~ C5 ~ ~ -  E5 ~ G5 ~ C6 ~ B5 G5  A5 ~ G5 ~ E5 ~ ~ -',
    bass: 'C3 - G3 - C3 - G3 -  A2 - E3 - A2 - E3 -  F2 - C3 - F2 - C3 -  G2 - D3 - G2 - B2 -',
    drums: 'k - h - s - h -  k - h - s - h -  k - h - s - h -  k - h - s h h h',
    leadWave: 'triangle',
  },
  // Level: treibender Debug-Groove (a-Moll)
  level: {
    bpm: 132,
    lead: 'A4 - C5 E5 - D5 C5 -  B4 - D5 G5 - F5 E5 -  A4 - C5 E5 - A5 G5 E5  D5 - B4 G4 - B4 C5 -',
    bass: 'A2 A2 A3 A2 A2 A3 A2 A3  G2 G2 G3 G2 G2 G3 G2 G3  F2 F2 F3 F2 F2 F3 F2 F3  E2 E2 E3 E2 E2 E3 G2 G#2',
    drums: 'k h s h k k s h  k h s h k k s h  k h s h k k s h  k h s h k s s s',
  },
  // Party/Finale: fröhlich, Four-on-the-floor (C-Dur)
  party: {
    bpm: 128,
    lead: 'C5 E5 G5 E5 C6 - G5 -  A4 C5 E5 C5 A5 - E5 -  F4 A4 C5 A4 F5 - C5 -  G4 B4 D5 B4 G5 ~ F5 -',
    bass: 'C3 C4 C3 C4 C3 C4 C3 C4  A2 A3 A2 A3 A2 A3 A2 A3  F2 F3 F2 F3 F2 F3 F2 F3  G2 G3 G2 G3 G2 G3 G2 G3',
    drums: 'k h s h k h s h  k h s h k h s h  k h s h k h s h  k h s h k s k s',
  },
};

const NOTE: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const freq = (n: string): number => {
  const m = /^([A-G]#?)(\d)$/.exec(n);
  if (!m) return 0;
  return 440 * Math.pow(2, (NOTE[m[1]] + (Number(m[2]) + 1) * 12 - 69) / 12);
};
const split = (s: string): string[] => s.trim().split(/\s+/);

class MusicPlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private track: Track | null = null;
  private name = '';
  private step = 0;
  private nextTime = 0;
  private timer: number | undefined;
  private paused = false;
  /** Gesamtlautstärke der Musik (Soundeffekte bleiben unberührt). */
  volume = 0.55;

  /** Spur starten (no-op, wenn sie schon läuft). Muss einmal nach einer Nutzeraktion aufgerufen werden. */
  play(name: keyof typeof TRACKS): void {
    if (!this.ensure()) return;
    this.paused = false;
    if (this.name === name) return;
    this.name = name;
    this.track = TRACKS[name];
    this.step = 0;
    this.nextTime = this.ctx!.currentTime + 0.08;
    if (this.timer === undefined) this.timer = window.setInterval(() => this.schedule(), 25);
  }

  /** Kurz anhalten (Pause, Nothalt) bzw. fortsetzen. */
  pause(): void { this.paused = true; }
  resume(): void { if (this.ctx) { this.paused = false; this.nextTime = this.ctx.currentTime + 0.05; } }
  stop(): void { this.name = ''; this.track = null; }

  private ensure(): boolean {
    const c = audioContext();
    if (!c) return false;
    if (!this.ctx) {
      this.ctx = c;
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      // Rauschpuffer für Snare/Hi-Hat
      const len = this.ctx.sampleRate * 0.3;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return true;
  }

  private schedule(): void {
    const ctx = this.ctx, t = this.track;
    if (!ctx || !t || !this.master) return;
    this.master.gain.setTargetAtTime(Sfx.muted || this.paused ? 0 : this.volume, ctx.currentTime, 0.05);
    if (ctx.state !== 'running') { this.nextTime = ctx.currentTime + 0.05; return; }
    if (this.paused) { this.nextTime = ctx.currentTime + 0.05; return; }
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.05;
    const stepDur = 60 / t.bpm / 2; // Achtelnote
    const lead = split(t.lead), bass = split(t.bass), drums = split(t.drums);
    while (this.nextTime < ctx.currentTime + 0.12) {
      const i = this.step % lead.length;
      const at = this.nextTime;
      // Haltebögen: Länge der Note bis zum nächsten Nicht-'~'
      let hold = 1;
      while (lead[(i + hold) % lead.length] === '~' && hold < 8) hold++;
      if (lead[i] !== '-' && lead[i] !== '~') this.tone(freq(lead[i]), at, stepDur * hold * 0.9, t.leadWave ?? 'square', 0.07);
      const b = bass[i % bass.length];
      if (b && b !== '-' && b !== '~') this.tone(freq(b), at, stepDur * 0.85, 'triangle', 0.16);
      const dr = drums[i % drums.length];
      if (dr === 'k') this.kick(at);
      else if (dr === 's') this.hit(at, 0.12, 1800, 0.09);
      else if (dr === 'h') this.hit(at, 0.03, 7000, 0.03);
      this.nextTime += stepDur;
      this.step++;
    }
  }

  private tone(f: number, at: number, dur: number, wave: OscillatorType, vol: number): void {
    if (!f) return;
    const ctx = this.ctx!, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(f, at);
    g.gain.setValueAtTime(vol, at);
    g.gain.setValueAtTime(vol, at + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(this.master!);
    o.start(at);
    o.stop(at + dur + 0.02);
  }

  private kick(at: number): void {
    const ctx = this.ctx!, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, at);
    o.frequency.exponentialRampToValueAtTime(40, at + 0.12);
    g.gain.setValueAtTime(0.35, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.15);
    o.connect(g).connect(this.master!);
    o.start(at);
    o.stop(at + 0.17);
  }

  private hit(at: number, dur: number, cutoff: number, vol: number): void {
    const ctx = this.ctx!, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.noise;
    f.type = 'highpass';
    f.frequency.value = cutoff;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(f).connect(g).connect(this.master!);
    src.start(at);
    src.stop(at + dur + 0.02);
  }
}

export const Music = new MusicPlayer();
