/** Sicherer localStorage-Zugriff (Private Mode / blockierte Speicher werfen Fehler). */
export const store = {
  get(key: string): string | null {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key: string, value: string): void {
    try { localStorage.setItem(key, value); } catch { /* ignorieren */ }
  },
  remove(key: string): void {
    try { localStorage.removeItem(key); } catch { /* ignorieren */ }
  },
};
