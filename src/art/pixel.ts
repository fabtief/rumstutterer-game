import Phaser from 'phaser';

type Col = number | string;
const css = (c: Col): string => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c);

/**
 * Zeichenfläche im Pixel-Raster: 1 Texel = 1 Grafik-Pixel. Angezeigt wird mit Faktor PX (nearest).
 */
export class PixelArt {
  readonly ctx: CanvasRenderingContext2D;
  private tex: Phaser.Textures.CanvasTexture;

  constructor(scene: Phaser.Scene, key: string, readonly w: number, readonly h: number) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    this.tex = scene.textures.createCanvas(key, w, h)!;
    this.ctx = this.tex.getContext();
    this.ctx.imageSmoothingEnabled = false;
  }

  r(x: number, y: number, w: number, h: number, c: Col, a = 1): this {
    this.ctx.globalAlpha = a;
    this.ctx.fillStyle = css(c);
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    this.ctx.globalAlpha = 1;
    return this;
  }

  p(x: number, y: number, c: Col): this { return this.r(x, y, 1, 1, c); }

  /** Schachbrett-Dithering (für Verläufe und Glas). */
  dither(x: number, y: number, w: number, h: number, c: Col, phase = 0): this {
    this.ctx.fillStyle = css(c);
    for (let yy = 0; yy < h; yy++) for (let xx = (yy + phase) % 2; xx < w; xx += 2) this.ctx.fillRect(x + xx, y + yy, 1, 1);
    return this;
  }

  /** Dicke Pixel-Linie. */
  line(x0: number, y0: number, x1: number, y1: number, c: Col, t = 1): this {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    this.ctx.fillStyle = css(c);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n - t / 2), y = Math.round(y0 + ((y1 - y0) * i) / n - t / 2);
      this.ctx.fillRect(x, y, t, t);
    }
    return this;
  }

  circle(cx: number, cy: number, r: number, c: Col): this {
    this.ctx.fillStyle = css(c);
    for (let y = -r; y <= r; y++) {
      const w = Math.round(Math.sqrt(r * r - y * y));
      this.ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1);
    }
    return this;
  }

  text(x: number, y: number, s: string, c: Col, size = 8): this {
    this.ctx.fillStyle = css(c);
    this.ctx.font = `${size}px 'Press Start 2P'`;
    this.ctx.textBaseline = 'top';
    this.ctx.fillText(s, x, y);
    return this;
  }

  done(): void { this.tex.refresh(); }
}
