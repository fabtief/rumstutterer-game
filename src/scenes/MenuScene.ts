import Phaser from 'phaser';
import { C, GAME_SUBTITLE, GAME_TITLE, H, W, setupCamera } from '../config/game';
import { formatTime, run } from '../core/RunState';
import { Music } from '../core/Music';
import { Sfx } from '../core/Sfx';
import { LEVELS } from '../data/levels';
import { SETS } from '../sets';
import type { SetHandle } from '../sets/types';
import { button, mkText, panel } from '../ui/text';

export class MenuScene extends Phaser.Scene {
  private menuButtons: Phaser.GameObjects.Container[] = [];
  private backdrop?: SetHandle;

  constructor() { super('Menu'); }

  create(): void {
    setupCamera(this);
    this.cameras.main.fadeIn(300, 11, 15, 23);
    Music.play('menu');
    // Lebendige Lackierlinie als Hintergrund
    this.backdrop = SETS.paintshop.build(this);
    this.add.rectangle(0, 0, W, H, 0x0b0f17, 0.62).setOrigin(0).setDepth(50);

    mkText(this, W / 2, 86, GAME_TITLE, { font: 'title', size: 54, color: '#ffc53d', origin: [0.5, 0.5], stroke: '#7a1010', strokeThickness: 10 }).setDepth(51);
    mkText(this, W / 2, 138, GAME_SUBTITLE, { font: 'title', size: 22, origin: [0.5, 0.5], stroke: '#0b0f17', strokeThickness: 6 }).setDepth(51);
    mkText(this, W / 2, 168, 'Cyberfab Edition', { size: 16, color: '#9aa5b4', origin: [0.5, 0.5] }).setDepth(51);

    const saved = run.hasSaved() && run.load();
    const finished = saved && run.levelIndex >= LEVELS.length;
    const items: [string, () => void, number][] = [];
    if (saved && !finished) {
      items.push([`Weiter · Level ${run.levelIndex + 1} · ${formatTime(run.totalMs)}`, () => this.go(() => this.scene.start('Level', { index: run.levelIndex })), C.red]);
      items.push(['Neuer Run', () => this.go(() => this.newRun()), C.white]);
    } else if (finished) {
      items.push(['Ergebnis ansehen', () => this.go(() => this.scene.start('Finale')), C.red]);
      items.push(['Neuer Run', () => this.go(() => this.newRun()), C.white]);
    } else items.push(['Spiel starten', () => this.go(() => this.newRun()), C.red]);
    items.push(['Bestenliste', () => this.go(() => this.scene.start('Highscore')), C.white]);
    items.push(['So geht’s', () => this.help(), C.panel2]);
    this.menuButtons = items.map(([label, cb, fill], i) =>
      button(this, W / 2, 232 + i * 66, label, () => { Music.play('menu'); Sfx.play('ok'); cb(); }, { w: 420, h: 52, fill, depth: 51, size: label.length > 24 ? 13 : 17 }));
  }

  update(_t: number, dt: number): void { this.backdrop?.update(dt); }

  private go(fn: () => void): void {
    this.enterFullscreen();
    this.cameras.main.fadeOut(250, 11, 15, 23);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, fn);
  }

  private enterFullscreen(): void {
    if (!this.sys.game.device.input.touch || this.scale.isFullscreen || !this.scale.fullscreen.available) return;
    try {
      this.scale.startFullscreen();
      const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
      o.lock?.('landscape').catch(() => undefined);
    } catch { /* ignorieren */ }
  }

  private newRun(): void {
    run.reset();
    this.scene.start('Level', { index: 0 });
  }

  private help(): void {
    this.menuButtons.forEach((b) => b.disableInteractive());
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0).setDepth(60);
    const g = this.add.graphics().setDepth(61);
    panel(g, 130, 54, W - 260, H - 108, C.red);
    const t = mkText(this, 160, 80, 'SO GEHT’S', { font: 'title', size: 20, color: '#ffc53d' }).setDepth(62);
    const b = mkText(this, 160, 116,
      '• Lauf zur gestörten Anlage (Rauch, rote Ampel, wilder Roboter).\n' +
      '• Antippen oder E: Problem ansehen und das passende Werkzeug wählen.\n' +
      '• Das Symbol über der Anlage verrät, welches Werkzeug hilft.\n' +
      '• Kurz tippen, Fix einspielen, fertig!\n\n' +
      '• Rote Kollegen halten dich auf: drüberspringen! Blaue haben Tipps.\n' +
      '• Finger weg vom Nothalt am Arbeitsplatz …\n\n' +
      'Schnellste Gesamtzeit gewinnt.',
      { size: 16, wrap: W - 320 }).setDepth(62);
    const ok = button(this, W / 2, H - 96, 'Verstanden', () => {
      [dim, g, t, b, ok].forEach((o) => o.destroy());
      this.menuButtons.forEach((m) => m.setInteractive());
    }, { w: 240, fill: C.white, depth: 62 });
  }
}
