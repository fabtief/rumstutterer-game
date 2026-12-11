import Phaser from 'phaser';
import { buildSprites } from '../art/sprites';
import { H, W, setupCamera } from '../config/game';
import { mkText } from '../ui/text';

/** Lädt Schriften und ein optionales Logo (public/logo.png), erzeugt die Sprites. */
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload(): void {
    setupCamera(this);
    mkText(this, W / 2, H / 2, 'LADE …', { font: 'title', size: 18, color: '#ffc53d', origin: [0.5, 0.5] });
    this.load.on('loaderror', () => undefined);
    this.load.image('logo', 'logo.png');
  }

  create(): void {
    const fonts = Promise.all([document.fonts.load("8px 'Press Start 2P'"), document.fonts.load("20px 'VT323'")]).catch(() => undefined);
    void Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => {
      buildSprites(this);
      this.scene.start('Menu');
    });
  }
}
