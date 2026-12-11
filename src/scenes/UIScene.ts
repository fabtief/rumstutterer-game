import Phaser from 'phaser';
import { C, H, W, setupCamera } from '../config/game';
import { formatTime, run } from '../core/RunState';
import { Sfx } from '../core/Sfx';
import { LEVELS } from '../data/levels';
import type { LevelDef } from '../data/types';
import { Modal, type ModalOpts } from '../ui/Modal';
import { hitArea, mkText, panel } from '../ui/text';

export interface TouchState { left: boolean; right: boolean; jump: boolean; interact: boolean }

/** Was die UI von der Level-Szene braucht. */
export interface LevelApi {
  def: LevelDef;
  openPause(): void;
  nearTarget(): boolean;
}

export interface DialogOpts extends ModalOpts {
  /** Timer anhalten, solange das Fenster offen ist (Briefing, Pause, Erfolg). */
  stopTimer?: boolean;
}

/**
 * Overlay über der Level-Szene: HUD, Touch-Steuerung, Dialoge, Einblendungen.
 * Eigene, feste Kamera – die Level-Kamera scrollt darunter.
 */
export class UIScene extends Phaser.Scene {
  level?: LevelApi;
  touch: TouchState = { left: false, right: false, jump: false, interact: false };
  ready = false;

  private pending?: LevelApi;
  private modal?: Modal;
  private stopsTimer = false;
  private hudLevel!: Phaser.GameObjects.Text;
  private hudMission!: Phaser.GameObjects.Text;
  private hudTimer!: Phaser.GameObjects.Text;
  private muteIcon!: Phaser.GameObjects.Graphics;
  private touchGfx: Phaser.GameObjects.Graphics[] = [];
  private interactBtn?: Phaser.GameObjects.Graphics;
  private hudInputs: Phaser.GameObjects.GameObject[] = [];

  constructor() { super('UI'); }

  init(data: { level?: LevelApi }): void { this.pending = data.level; }

  get isModal(): boolean { return !!this.modal; }
  get timerStopped(): boolean { return !!this.modal && this.stopsTimer; }

  create(): void {
    setupCamera(this, null);
    this.input.addPointer(3);
    this.buildHud();
    this.buildTouch();
    const kb = this.input.keyboard!;
    kb.on('keydown-M', () => this.toggleMute());
    kb.on('keydown-ESC', () => { if (!this.isModal) this.level?.openPause(); });
    if (this.pending) this.bind(this.pending);
    this.ready = true;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.ready = false; this.level = undefined; this.modal = undefined; });
  }

  bind(level: LevelApi): void {
    this.level = level;
    this.modal?.close();
    this.touch = { left: false, right: false, jump: false, interact: false };
    this.hudLevel.setText(`LEVEL ${level.def.no}/${LEVELS.length}`);
    this.hudMission.setText(level.def.mission);
    this.scene.bringToTop();
  }

  update(): void {
    this.hudTimer.setText(formatTime(run.totalMs, true));
    this.interactBtn?.setAlpha(this.level?.nearTarget() ? 1 : 0.4);
  }

  // ------------------------------------------------------------------ HUD
  private buildHud(): void {
    const g = this.add.graphics();
    g.fillStyle(0x0b0f17, 0.85).fillRect(0, 0, W, 50);
    g.fillStyle(C.red, 1).fillRect(0, 50, W, 3);
    this.hudLevel = mkText(this, 14, 9, '', { font: 'title', size: 15, color: '#ffc53d' });
    this.hudMission = mkText(this, 14, 26, '', { size: 14, color: '#c9d2de' });
    this.hudTimer = mkText(this, W / 2 + 120, 25, '00:00.0', { font: 'title', size: 22, origin: [0.5, 0.5] });
    const btn = (x: number, cb: () => void): Phaser.GameObjects.Graphics => {
      const bg = this.add.graphics();
      panel(bg, x - 19, 7, 38, 36, C.line, C.panel2);
      const icon = this.add.graphics();
      const z = hitArea(this, x - 24, 2, 48, 48);
      z.on('pointerup', () => { Sfx.play('blip'); cb(); });
      this.hudInputs.push(z);
      return icon;
    };
    this.muteIcon = btn(W - 80, () => this.toggleMute());
    this.drawMute();
    btn(W - 30, () => { if (!this.isModal) this.level?.openPause(); })
      .fillStyle(0xffffff, 1).fillRect(W - 37, 17, 5, 16).fillRect(W - 28, 17, 5, 16);
  }

  toggleMute(): void {
    Sfx.setMuted(!Sfx.muted);
    this.drawMute();
  }

  /** Lautsprecher-Symbol (durchgestrichen = stumm). */
  private drawMute(): void {
    const g = this.muteIcon.clear(), x = W - 80;
    g.fillStyle(0xffffff, 1).fillRect(x - 11, 20, 6, 10).fillTriangle(x - 6, 25, x + 2, 15, x + 2, 35);
    if (Sfx.muted) g.fillStyle(C.red, 1).fillRect(x + 5, 22, 3, 3).fillRect(x + 8, 25, 3, 3).fillRect(x + 11, 28, 3, 3).fillRect(x + 11, 22, 3, 3).fillRect(x + 5, 28, 3, 3);
    else g.fillRect(x + 5, 21, 2, 8).fillRect(x + 9, 18, 2, 14);
  }

  /** Zeitstrafe sichtbar machen. */
  penalty(s: number): void {
    run.addPenalty(s);
    const t = mkText(this, W / 2 + 200, 25, `+${s}s`, { font: 'title', size: 18, color: '#ff4d5e', origin: [0, 0.5], stroke: '#0b0f17', strokeThickness: 4 });
    this.tweens.add({ targets: t, y: 70, alpha: 0, duration: 1400, ease: 'Cubic.out', onComplete: () => t.destroy() });
    this.tweens.add({ targets: this.hudTimer, scale: 1.3, duration: 120, yoyo: true });
  }

  // ------------------------------------------------------------------ Touch
  private buildTouch(): void {
    type Draw = (g: Phaser.GameObjects.Graphics, cx: number, cy: number) => void;
    // Jede Taste merkt sich, welcher Finger sie hält. Loslassen eines Fingers (z. B. Springen)
    // gibt nur dessen Taste frei – „rechts“ bleibt gedrückt, der Sprung geht diagonal weiter.
    const releases: Map<number, () => void>[] = [];
    const mk = (cx: number, cy: number, draw: Draw, on: (d: boolean) => void): Phaser.GameObjects.Graphics => {
      const g = this.add.graphics().setAlpha(0.75).setVisible(false);
      panel(g, cx - 34, cy - 34, 68, 68, C.line, C.panel2);
      draw(g, cx, cy);
      const z = hitArea(this, cx - 44, cy - 44, 88, 88);
      const owners = new Map<number, () => void>();
      releases.push(owners);
      const release = (p: Phaser.Input.Pointer): void => {
        if (!owners.has(p.id)) return;
        owners.delete(p.id);
        if (owners.size === 0) on(false);
      };
      z.on('pointerdown', (p: Phaser.Input.Pointer) => { owners.set(p.id, () => release(p)); on(true); });
      z.on('pointerup', release);
      z.on('pointerout', release);
      this.touchGfx.push(g);
      return g;
    };
    const tri = (d: 'l' | 'r' | 'u'): Draw => (g, x, y) => {
      g.fillStyle(0xffffff, 1);
      if (d === 'l') g.fillTriangle(x - 14, y, x + 10, y - 16, x + 10, y + 16);
      if (d === 'r') g.fillTriangle(x + 14, y, x - 10, y - 16, x - 10, y + 16);
      if (d === 'u') g.fillTriangle(x, y - 14, x - 16, y + 10, x + 16, y + 10);
    };
    const y = H - 58;
    mk(54, y, tri('l'), (d) => { this.touch.left = d; });
    mk(138, y, tri('r'), (d) => { this.touch.right = d; });
    mk(W - 138, y, tri('u'), (d) => { this.touch.jump = d; });
    this.interactBtn = mk(W - 54, y, (g, x, yy) => {
      g.fillStyle(C.yellow, 1).fillRect(x - 14, yy - 14, 28, 28);
      g.fillStyle(0x0b0f17, 1).fillRect(x - 3, yy - 10, 6, 13).fillRect(x - 3, yy + 6, 6, 5);
    }, (d) => { if (d) this.touch.interact = true; });
    const show = (): void => this.touchGfx.forEach((g) => g.setVisible(true));
    if (this.sys.game.device.input.touch) show();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { if (p.wasTouch) show(); });
    // Sicherheitsnetz: Finger, der irgendwo losgelassen wird, gibt nur seine eigenen Tasten frei.
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => releases.forEach((m) => m.get(p.id)?.()));
  }

  // ------------------------------------------------------------------ Dialoge
  dialog(o: DialogOpts): Modal {
    this.modal?.close();
    this.hudInputs.forEach((z) => { if (z.input) z.input.enabled = false; });
    const m: Modal = new Modal(this, o, () => {
      if (this.modal !== m) return;
      this.modal = undefined;
      this.stopsTimer = false;
      this.hudInputs.forEach((z) => { if (z.input) z.input.enabled = true; });
    });
    this.modal = m;
    this.stopsTimer = !!o.stopTimer;
    this.scene.bringToTop();
    return m;
  }

  closeDialog(): void { this.modal?.close(); }

  toast(text: string, color = '#ffffff'): void {
    const t = mkText(this, W / 2, 74, text, { font: 'title', size: 15, color, origin: [0.5, 0], stroke: '#0b0f17', strokeThickness: 6 });
    this.tweens.add({ targets: t, alpha: 0, y: 64, delay: 1500, duration: 500, onComplete: () => t.destroy() });
  }

  /** Großer Schriftzug quer über den Bildschirm (z. B. NOTHALT). Hält den Timer nicht an. */
  banner(text: string, color: string, ms: number, done?: () => void): void {
    const bg = this.add.rectangle(0, H / 2 - 46, W, 92, 0x000000, 0.75).setOrigin(0);
    const t = mkText(this, W / 2, H / 2, text, { font: 'title', size: 44, color, origin: [0.5, 0.5], stroke: '#0b0f17', strokeThickness: 8 });
    this.tweens.add({ targets: t, scale: { from: 1.3, to: 1 }, duration: 250, ease: 'Back.out' });
    this.time.delayedCall(ms, () => { bg.destroy(); t.destroy(); done?.(); });
  }
}
