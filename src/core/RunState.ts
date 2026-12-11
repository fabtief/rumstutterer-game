import { store } from './storage';

const KEY = 'rumstutterer.run.v2';

interface Saved {
  levelIndex: number; elapsedMs: number; penaltyMs: number;
  wrong: number; interruptions: number; dodged: number; tips: number;
  eggs: string[]; levelTimesMs: number[]; stars: number[];
}

/** Zustand eines kompletten Runs; wird laufend gesichert, damit Neuladen keinen Zeitvorteil bringt. */
export class RunState {
  levelIndex = 0;
  elapsedMs = 0;
  penaltyMs = 0;
  wrong = 0;
  interruptions = 0;
  dodged = 0;
  tips = 0;
  eggs = new Set<string>();
  levelTimesMs: number[] = [];
  stars: number[] = [];
  levelStartTotalMs = 0;

  get totalMs(): number { return this.elapsedMs + this.penaltyMs; }

  reset(): void {
    Object.assign(this, { levelIndex: 0, elapsedMs: 0, penaltyMs: 0, wrong: 0, interruptions: 0, dodged: 0, tips: 0, levelTimesMs: [], stars: [], levelStartTotalMs: 0 });
    this.eggs = new Set();
    store.remove(KEY);
  }

  startLevel(i: number): void { this.levelIndex = i; this.levelStartTotalMs = this.totalMs; this.save(); }
  addPenalty(s: number): void { this.penaltyMs += s * 1000; this.save(); }
  finishLevel(stars: number): number {
    const t = this.totalMs - this.levelStartTotalMs;
    this.levelTimesMs[this.levelIndex] = t;
    this.stars[this.levelIndex] = stars;
    this.save();
    return t;
  }
  get levelMs(): number { return this.totalMs - this.levelStartTotalMs; }

  save(): void {
    const s: Saved = {
      levelIndex: this.levelIndex, elapsedMs: this.elapsedMs, penaltyMs: this.penaltyMs, wrong: this.wrong,
      interruptions: this.interruptions, dodged: this.dodged, tips: this.tips, eggs: [...this.eggs],
      levelTimesMs: this.levelTimesMs, stars: this.stars,
    };
    store.set(KEY, JSON.stringify(s));
  }

  load(): boolean {
    const raw = store.get(KEY);
    if (!raw) return false;
    try {
      const s = JSON.parse(raw) as Saved;
      Object.assign(this, { ...s, eggs: new Set(s.eggs) });
      return true;
    } catch { return false; }
  }

  hasSaved(): boolean {
    const raw = store.get(KEY);
    if (!raw) return false;
    try { const s = JSON.parse(raw) as Saved; return s.elapsedMs > 0 || s.levelIndex > 0; } catch { return false; }
  }
}

export const run = new RunState();

export function formatTime(ms: number, tenths = false): string {
  const t = Math.max(0, ms) / 1000;
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  const base = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return tenths ? `${base}.${Math.floor((t * 10) % 10)}` : base;
}
