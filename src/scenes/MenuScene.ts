import Phaser from 'phaser';
import { C, GAME_SUBTITLE, GAME_TITLE, H, W, setupCamera } from '../config/game';
import { formatTime, run } from '../core/RunState';
import { Music } from '../core/Music';
import { getOutfit, outfitName, setOutfit } from '../core/outfit';
import { Sfx } from '../core/Sfx';
import { isIOS, isStandalone } from '../core/device';
import { OUTFITS, type OutfitId } from '../art/sprites';
import { LEVELS } from '../data/levels';
import { SETS } from '../sets';
import type { SetHandle } from '../sets/types';
import { button, hitArea, mkText, panel } from '../ui/text';

export class MenuScene extends Phaser.Scene {
  private menuButtons: Phaser.GameObjects.Container[] = [];
  private backdrop?: SetHandle;
  private heroPreview?: Phaser.GameObjects.Sprite;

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
    items.push([`Outfit: ${outfitName(getOutfit())}`, () => this.wardrobe(), C.yellow]);
    items.push(['Bestenliste', () => this.go(() => this.scene.start('Highscore')), C.white]);
    items.push(['So geht’s', () => this.help(), C.panel2]);
    const gap = items.length > 4 ? 58 : 66;
    this.menuButtons = items.map(([label, cb, fill], i) =>
      button(this, W / 2, 222 + i * gap, label, () => { Music.play('menu'); Sfx.play('ok'); cb(); }, { w: 420, h: 50, fill, depth: 51, size: label.length > 24 ? 13 : 17 }));

    // Spielfigur im gewählten Outfit, läuft auf der Stelle
    this.heroPreview = this.add.sprite(118, 500, `hero-${getOutfit()}_0`).setOrigin(0.5, 1).setScale(2).setDepth(51);
    this.heroPreview.play(`hero-${getOutfit()}_walk`);

    // iPhone/iPad in Safari: echter Vollbildmodus geht nur über „Zum Home-Bildschirm“.
    if (isIOS() && !isStandalone()) {
      const hint = mkText(this, W / 2, H - 14, 'iPhone: Vollbild? Hier tippen', { size: 14, color: '#ffc53d', origin: [0.5, 1] }).setDepth(51);
      this.tweens.add({ targets: hint, alpha: 0.5, duration: 900, yoyo: true, repeat: -1 });
      const z = hitArea(this, W / 2 - 150, H - 40, 300, 40).setDepth(52);
      z.on('pointerup', () => { Sfx.play('blip'); this.iosHint(); });
      this.menuButtons.push(z as unknown as Phaser.GameObjects.Container);
    }
  }

  /** Overlay-Helfer: Menü sperren, Panel zeigen, mit „close“ wieder freigeben. */
  private overlay(title: string, accent: number, h = H - 108): { objs: Phaser.GameObjects.GameObject[]; close: () => void; top: number } {
    this.menuButtons.forEach((b) => b.disableInteractive());
    const top = (H - h) / 2;
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0).setDepth(60);
    const g = this.add.graphics().setDepth(61);
    panel(g, 110, top, W - 220, h, accent);
    const t = mkText(this, 140, top + 26, title, { font: 'title', size: 20, color: '#ffc53d' }).setDepth(62);
    const objs: Phaser.GameObjects.GameObject[] = [dim, g, t];
    return {
      objs, top,
      close: () => { objs.forEach((o) => o.destroy()); this.menuButtons.forEach((m) => m.setInteractive()); },
    };
  }

  /** Garderobe: Outfit der Spielfigur wählen. */
  private wardrobe(): void {
    const ov = this.overlay('GARDEROBE', C.yellow);
    let sel: OutfitId = getOutfit();
    const n = OUTFITS.length;
    const cw = 132, gap = 10, x0 = W / 2 - (n * cw + (n - 1) * gap) / 2;
    const cardsG = this.add.graphics().setDepth(62);
    ov.objs.push(cardsG);
    const draw = (): void => {
      cardsG.clear();
      OUTFITS.forEach((o, i) => {
        const x = x0 + i * (cw + gap);
        cardsG.fillStyle(o.id === sel ? C.yellow : C.line, 1).fillRect(x, ov.top + 70, cw, 250);
        cardsG.fillStyle(o.id === sel ? 0x2c3c5c : C.panel2, 1).fillRect(x + 4, ov.top + 74, cw - 8, 242);
      });
    };
    draw();
    OUTFITS.forEach((o, i) => {
      const x = x0 + i * (cw + gap);
      const spr = this.add.sprite(x + cw / 2, ov.top + 280, `hero-${o.id}_0`).setOrigin(0.5, 1).setScale(2.2).setDepth(63);
      const name = mkText(this, x + cw / 2, ov.top + 298, o.name, { font: 'title', size: 13, origin: [0.5, 0.5] }).setDepth(63);
      const z = hitArea(this, x, ov.top + 70, cw, 250).setDepth(64);
      z.on('pointerup', () => {
        sel = o.id;
        setOutfit(sel);
        Sfx.play('ok');
        draw();
        ov.objs.forEach((obj) => { if (obj instanceof Phaser.GameObjects.Sprite) obj.stop().setTexture(`${obj.texture.key.split('_')[0]}_0`); });
        spr.play(`hero-${o.id}_walk`);
        this.heroPreview?.play(`hero-${o.id}_walk`);
      });
      if (o.id === sel) spr.play(`hero-${o.id}_walk`);
      ov.objs.push(spr, name, z);
    });
    const ok = button(this, W / 2, H - 92, 'Fertig', () => {
      ov.close();
      Sfx.play('ok');
      this.scene.restart();
    }, { w: 240, fill: C.white, depth: 64 });
    ov.objs.push(ok);
  }

  /** Anleitung für Vollbild auf dem iPhone (Safari kann Webseiten nicht selbst in Vollbild schalten). */
  private iosHint(): void {
    const ov = this.overlay('VOLLBILD AM IPHONE', C.red, 340);
    const b = mkText(this, 140, ov.top + 70,
      'Safari erlaubt Webseiten auf dem iPhone keinen Vollbildmodus.\nSo startet das Spiel trotzdem ohne Browserleisten:\n\n' +
      '1. Unten auf das Teilen-Symbol tippen (Quadrat mit Pfeil)\n' +
      '2. „Zum Home-Bildschirm“ wählen\n' +
      '3. Das Spiel künftig über das neue Symbol starten',
      { size: 16, wrap: W - 280 }).setDepth(62);
    ov.objs.push(b);
    const ok = button(this, W / 2, ov.top + 340 - 44, 'Alles klar', () => ov.close(), { w: 240, fill: C.white, depth: 64 });
    ov.objs.push(ok);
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
    const ov = this.overlay('SO GEHT’S', C.red);
    const b = mkText(this, 140, ov.top + 64,
      '• Lauf zur gestörten Anlage (Rauch, rote Ampel, wilder Roboter).\n' +
      '• Antippen oder E: Problem ansehen und das passende Werkzeug wählen.\n' +
      '• Das Symbol über der Anlage verrät, welches Werkzeug hilft.\n' +
      '• Kurz tippen, Fix einspielen, fertig!\n\n' +
      '• Rote Kollegen halten dich auf: drüberspringen! Blaue haben Tipps.\n' +
      '• Finger weg vom Nothalt am Operator Desk …\n\n' +
      'Schnellste Gesamtzeit gewinnt.',
      { size: 16, wrap: W - 280 }).setDepth(62);
    const ok = button(this, W / 2, H - 92, 'Verstanden', () => ov.close(), { w: 240, fill: C.white, depth: 64 });
    ov.objs.push(b, ok);
  }
}
