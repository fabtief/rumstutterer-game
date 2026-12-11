import { BALANCE } from '../config/balance';
import { LEVELS } from '../data/levels';
import { store } from './storage';

export interface ScoreEntry {
  name: string;
  time_ms: number;
  created_at: string;
}

export interface SubmitStats {
  wrong_guesses: number;
  interruptions: number;
}

export interface HighscoreResult<T> {
  data: T;
  /** 'remote' = gemeinsame Online-Liste, 'local' = nur dieser Browser (Fallback). */
  source: 'remote' | 'local';
  error?: string;
}

const URL_ = (import.meta.env.VITE_SUPABASE_URL ?? '').replace(/\/$/, '');
const KEY_ = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';
const LOCAL_KEY = 'rumstutterer.scores.v1';
const TABLE = 'scores';

export const remoteConfigured = (): boolean => Boolean(URL_ && KEY_);

/** Neue Supabase-Schlüssel (sb_publishable_…) nur im apikey-Header; alte anon-JWTs zusätzlich als Bearer. */
const headers = (): Record<string, string> => ({
  apikey: KEY_,
  ...(KEY_.startsWith('eyJ') ? { Authorization: `Bearer ${KEY_}` } : {}),
  'Content-Type': 'application/json',
});

function readLocal(): ScoreEntry[] {
  try { return JSON.parse(store.get(LOCAL_KEY) ?? '[]') as ScoreEntry[]; } catch { return []; }
}

function writeLocal(entry: ScoreEntry): void {
  const list = [...readLocal(), entry].sort((a, b) => a.time_ms - b.time_ms).slice(0, 50);
  store.set(LOCAL_KEY, JSON.stringify(list));
}

export function sanitizeName(raw: string): string {
  return raw.replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 16);
}

/** Top-N der Bestenliste (niedrigere Zeit = besser). Fällt bei Fehlern auf lokale Liste zurück. */
export async function fetchTop(limit = 10): Promise<HighscoreResult<ScoreEntry[]>> {
  if (remoteConfigured()) {
    try {
      const res = await fetch(
        `${URL_}/rest/v1/${TABLE}?select=name,time_ms,created_at&order=time_ms.asc&limit=${limit}`,
        { headers: headers() },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { data: (await res.json()) as ScoreEntry[], source: 'remote' };
    } catch (e) {
      return { data: readLocal().slice(0, limit), source: 'local', error: String(e) };
    }
  }
  return { data: readLocal().slice(0, limit), source: 'local' };
}

/** Run einreichen. Pragmatischer Schutz: Plausibilitätsprüfung hier, harte Checks in supabase/schema.sql. */
export async function submitScore(nameRaw: string, timeMs: number, stats: SubmitStats): Promise<HighscoreResult<boolean>> {
  const name = sanitizeName(nameRaw) || 'Anonym';
  const time_ms = Math.round(timeMs);
  if (time_ms < BALANCE.minPlausiblePerLevelMs * LEVELS.length) {
    return { data: false, source: 'local', error: 'Zeit unplausibel kurz' };
  }
  const entry: ScoreEntry = { name, time_ms, created_at: new Date().toISOString() };
  store.set('rumstutterer.name', name);
  if (remoteConfigured()) {
    try {
      const res = await fetch(`${URL_}/rest/v1/${TABLE}`, {
        method: 'POST',
        headers: { ...headers(), Prefer: 'return=minimal' },
        body: JSON.stringify({ name, time_ms, ...stats }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { data: true, source: 'remote' };
    } catch (e) {
      writeLocal(entry);
      return { data: true, source: 'local', error: String(e) };
    }
  }
  writeLocal(entry);
  return { data: true, source: 'local' };
}

export const lastName = (): string => store.get('rumstutterer.name') ?? '';
