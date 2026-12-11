/**
 * Gemeinsamer AudioContext für Soundeffekte und Musik – inklusive „Unlock“.
 *
 * Browser (vor allem Safari auf iPhone/iPad) geben Ton nur frei, wenn der AudioContext direkt
 * im Moment einer Nutzeraktion erzeugt oder fortgesetzt wird. Phaser verarbeitet Tipps aber erst
 * im nächsten Spieltakt. Deshalb hängen wir uns hier direkt an die Browser-Ereignisse.
 */
let ctx: AudioContext | null = null;

export function audioContext(): AudioContext | null {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state !== 'running' && !document.hidden) void ctx.resume().catch(() => undefined);
  return ctx;
}

function unlock(): void {
  // iOS 17+: Ton auch bei aktivem Lautlos-Schalter abspielen (wie ein Video).
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch { /* ignorieren */ }
  const c = audioContext();
  if (!c) return;
  // Ein stiller Mini-Puffer „weckt“ ältere iOS-Versionen auf.
  try {
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination);
    src.start(0);
  } catch { /* ignorieren */ }
}

['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'].forEach((ev) =>
  document.addEventListener(ev, unlock, { capture: true, passive: true }));

document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) void ctx.suspend().catch(() => undefined);
  else void ctx.resume().catch(() => undefined);
});
