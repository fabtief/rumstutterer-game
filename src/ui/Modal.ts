import Phaser from 'phaser';
import { C, H, W } from '../config/game';
import { Sfx } from '../core/Sfx';
import { button, mkText, panel } from './text';

export interface ModalButton { label: string; fill?: number; cb?: () => void }

export interface ModalOpts {
  title?: string;
  body?: string;
  accent?: number;
  width?: number;
  /** Höhe des freien Inhaltsbereichs unter dem Text (für Minispiele/Werkzeugleisten). */
  contentH?: number;
  buttons?: ModalButton[];
}

/**
 * Ein einzelnes modales Fenster. `content` ist der Bereich, in den Aufrufer eigene Objekte setzen
 * (Werkzeuge, Minispiele). Geschlossen wird über close().
 */
export class Modal {
  /** Alle Objekte des Fensters (bewusst kein Container, siehe hitArea). */
  readonly objects: Phaser.GameObjects.GameObject[] = [];
  private depth = 100;
  readonly content: { x: number; y: number; w: number; h: number };
  private onUpdate?: (t: number, dt: number) => void;
  private closed = false;

  constructor(private scene: Phaser.Scene, o: ModalOpts, private onClose?: () => void) {
    const pw = o.width ?? 620;
    const accent = o.accent ?? C.white;
    // Abdunkelung ohne eigene Eingabe: Die Szene sperrt die Spielwelt, solange ein Fenster offen ist.
    const dim = scene.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0);

    const pad = 26;
    const title = o.title ? mkText(scene, 0, 0, o.title, { font: 'title', size: 17, weight: '800', color: '#ffffff', wrap: pw - pad * 2 }) : undefined;
    const body = o.body ? mkText(scene, 0, 0, o.body, { size: 17, color: '#d6dbe1', wrap: pw - pad * 2, lineSpacing: 2 }) : undefined;
    const th = title ? title.height + 12 : 0;
    const bh = body ? body.height + 16 : 0;
    const ch = o.contentH ?? 0;
    const btnH = o.buttons?.length ? 70 : 0;
    const ph = pad + th + bh + ch + btnH + (btnH ? 0 : pad - 8);
    const px = (W - pw) / 2;
    const py = Math.max(12, (H - ph) / 2);

    const g = scene.add.graphics();
    panel(g, px, py, pw, ph, accent);
    g.fillStyle(accent, 1).fillRect(px + pad, py + 4, 56, 4);

    const items: Phaser.GameObjects.GameObject[] = [dim, g];
    if (title) items.push(title.setPosition(px + pad, py + pad));
    if (body) items.push(body.setPosition(px + pad, py + pad + th));
    this.content = { x: px + pad, y: py + pad + th + bh, w: pw - pad * 2, h: ch };

    if (o.buttons?.length) {
      const n = o.buttons.length;
      const bw = Math.min(240, (pw - pad * 2 - (n - 1) * 14) / n);
      const total = n * bw + (n - 1) * 14;
      o.buttons.forEach((b, i) => {
        const bx = W / 2 - total / 2 + bw / 2 + i * (bw + 14);
        items.push(button(scene, bx, py + ph - 42, b.label, () => { Sfx.play('blip'); this.close(); b.cb?.(); }, { w: bw, fill: b.fill }));
      });
    }

    this.add(...items);
  }

  add(...objs: Phaser.GameObjects.GameObject[]): void {
    objs.forEach((o) => {
      (o as unknown as { setDepth(d: number): void }).setDepth(this.depth++);
      this.objects.push(o);
    });
  }

  /** Per-Frame-Callback (z. B. für animierte Minispiele), läuft bis close(). */
  tick(fn: (t: number, dt: number) => void): void {
    // Phaser ruft Listener eines laufenden Events noch einmal auf, auch wenn sie gerade entfernt wurden.
    this.onUpdate = (t, dt) => { if (!this.closed) fn(t, dt); };
    this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.onUpdate);
  }

  get isOpen(): boolean { return !this.closed; }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    if (this.onUpdate) this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.onUpdate);
    this.objects.forEach((o) => o.destroy());
    this.onClose?.();
  }
}
