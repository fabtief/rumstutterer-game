import Phaser from 'phaser';
import { C, FONT_BODY, FONT_TITLE } from '../config/game';

export interface TextOpts {
  size?: number;
  font?: 'title' | 'body';
  /** Wird für Pixel-Schriften ignoriert (nur eine Stärke); bleibt für Kompatibilität. */
  weight?: string;
  color?: string;
  wrap?: number;
  align?: 'left' | 'center' | 'right';
  origin?: [number, number];
  stroke?: string;
  strokeThickness?: number;
  lineSpacing?: number;
}

/**
 * Text in Pixel-Schrift. Größen werden „wie bei einer normalen Schrift“ angegeben und intern
 * passend umgerechnet (Press Start 2P ist sehr breit, VT323 eher klein).
 */
export function mkText(scene: Phaser.Scene, x: number, y: number, str: string, o: TextOpts = {}): Phaser.GameObjects.Text {
  const title = o.font === 'title';
  const size = Math.round((o.size ?? 16) * (title ? 0.62 : 1.32));
  const t = scene.add.text(x, y, str, {
    fontFamily: title ? FONT_TITLE : FONT_BODY,
    fontSize: `${size}px`,
    color: o.color ?? '#f2f4f7',
    align: o.align ?? 'left',
    wordWrap: o.wrap ? { width: o.wrap, useAdvancedWrap: true } : undefined,
    stroke: o.stroke,
    strokeThickness: o.strokeThickness ?? 0,
    lineSpacing: o.lineSpacing ?? (title ? 6 : 0),
  });
  const canvas = scene.sys.game.config.renderType === Phaser.CANVAS;
  t.setResolution(canvas ? 1 : 3);
  const [ox, oy] = o.origin ?? [0, 0];
  return t.setOrigin(ox, oy);
}

/** Pixel-Panel: harte Kanten, zweifarbiger Rahmen, Schlagschatten. */
export function panel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, accent: number = C.line, fill: number = C.panel): void {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  g.fillStyle(0x000000, 0.45).fillRect(x + 6, y + 6, w, h);
  g.fillStyle(0x05070c, 1).fillRect(x - 2, y + 2, w + 4, h - 4).fillRect(x + 2, y - 2, w - 4, h + 4);
  g.fillStyle(accent, 1).fillRect(x, y + 2, w, h - 4).fillRect(x + 2, y, w - 4, h);
  g.fillStyle(fill, 0.98).fillRect(x + 4, y + 4, w - 8, h - 8);
  g.fillStyle(0xffffff, 0.06).fillRect(x + 4, y + 4, w - 8, 4);
}

export interface ButtonOpts { w?: number; h?: number; fill?: number; color?: string; size?: number; depth?: number }

/** Pixel-Button, groß genug für Daumen. */
export function button(scene: Phaser.Scene, cx: number, cy: number, label: string, cb: () => void, o: ButtonOpts = {}): Phaser.GameObjects.Container {
  const w = o.w ?? 220, h = o.h ?? 52;
  const fill = o.fill ?? C.white;
  const g = scene.add.graphics();
  const draw = (down: boolean): void => {
    g.clear();
    const dy = down ? 3 : 0;
    g.fillStyle(0x000000, 0.5).fillRect(-w / 2 + 4, -h / 2 + 5, w, h);
    g.fillStyle(0x05070c, 1).fillRect(-w / 2 - 2, -h / 2 + 2 + dy, w + 4, h - 4).fillRect(-w / 2 + 2, -h / 2 - 2 + dy, w - 4, h + 4);
    g.fillStyle(fill, 1).fillRect(-w / 2, -h / 2 + dy, w, h);
    g.fillStyle(0xffffff, 0.25).fillRect(-w / 2, -h / 2 + dy, w, 4);
    g.fillStyle(0x000000, 0.2).fillRect(-w / 2, h / 2 - 4 + dy, w, 4);
  };
  draw(false);
  const dark = fill === C.white || fill === C.yellow || fill === C.green;
  const t = mkText(scene, 0, 1, label, { font: 'title', size: o.size ?? 17, color: o.color ?? (dark ? '#0b0f17' : '#ffffff'), origin: [0.5, 0.5] });
  const c = scene.add.container(cx, cy, [g, t]).setSize(w, h).setDepth(o.depth ?? 0);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => { draw(true); t.y = 4; });
  c.on('pointerout', () => { draw(false); t.y = 1; });
  c.on('pointerup', () => { draw(false); t.y = 1; cb(); });
  return c;
}

/** Unsichtbare Trefferfläche (fast transparentes Rechteck; Zonen sortiert Phaser beim Antippen unzuverlässig). */
export function hitArea(scene: Phaser.Scene, x: number, y: number, w: number, h: number): Phaser.GameObjects.Rectangle {
  return scene.add.rectangle(x, y, w, h, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true });
}
