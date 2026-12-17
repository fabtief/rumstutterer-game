import Phaser from 'phaser';
import { C, H, RECIPIENT_NAME, W, setupCamera } from '../config/game';
import { lastName, remoteConfigured, sanitizeName, submitScore } from '../core/Highscore';
import { formatTime, run } from '../core/RunState';
import { Music } from '../core/Music';
import { getOutfit } from '../core/outfit';
import { buzz, Sfx } from '../core/Sfx';
import { BUG_LEVELS, LEVELS } from '../data/levels';
import { button, mkText, panel } from '../ui/text';

/** Abschluss: Auswertung aus dem echten Run, Geburtstagsgruß, Bestenlisten-Eintrag, Teilen. */
export class FinaleScene extends Phaser.Scene {
  private submitted = false;

  constructor() { super('Finale'); }

  create(): void {
    run.load();
    this.submitted = false;
    setupCamera(this, 0x0e1013);
    this.cameras.main.fadeIn(500, 14, 16, 19);
    Sfx.play('success');
    Music.play('party');
    buzz([60, 40, 60, 40, 200]);
    this.confetti();
    // Der Super-Bugfixer feiert mit
    const hero = this.add.image(96, 300, `super-${getOutfit()}_0`).setScale(2.4).setOrigin(0.5, 1).setDepth(2);
    this.tweens.add({ targets: hero, y: 288, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    [0, 1, 2].forEach((i) => this.add.sprite(W - 150 + i * 46, 300, `dancer${i}_a`).setOrigin(0.5, 1).setScale(1.3).play(`dance${i}`));

    const stars = run.stars.reduce((a, b) => a + (b ?? 0), 0);
    const lines: [string, number, string, boolean][] = [
      ['RUMSTUTTER MASTER', 34, '#ffc53d', true],
      [`Super-Bugfixer · ${BUG_LEVELS} / ${BUG_LEVELS} Bugs gefixt · ★ ${stars} / ${LEVELS.length * 3}`, 18, '#3ddc84', false],
      [`Gesamtzeit ${formatTime(run.totalMs, true)}`, 26, '#ffffff', true],
      [`${run.wrong} Fehlgriffe · ${run.interruptions}× aufgehalten · ${run.dodged}× ausgewichen · ${run.eggs.size} Easter Eggs`, 14, '#9aa3ae', false],
      ['100 % RUMGESTUTTERT', 16, '#e31937', true],
      [RECIPIENT_NAME ? `ALLES GUTE ZUM GEBURTSTAG, ${RECIPIENT_NAME.toUpperCase()}!` : 'ALLES GUTE ZUM GEBURTSTAG!', 20, '#ffc53d', true],
    ];
    let y = 46;
    lines.forEach(([text, size, color, title], i) => {
      const t = mkText(this, W / 2, y, text, { font: title ? 'title' : 'body', size, weight: title ? '800' : '600', color, origin: [0.5, 0] }).setAlpha(0);
      this.tweens.add({ targets: t, alpha: 1, delay: 300 * i, duration: 300 });
      y += size + 22;
    });
    this.time.delayedCall(300 * lines.length + 200, () => this.buildSubmit());
  }

  private confetti(): void {
    const cols = [C.red, C.white, C.yellow, C.blue, C.green];
    this.time.addEvent({
      delay: 80, loop: true, callback: () => {
        const p = this.add.rectangle(Phaser.Math.Between(0, W), -10, 7, 11, Phaser.Utils.Array.GetRandom(cols));
        this.tweens.add({ targets: p, y: H + 20, x: p.x + Phaser.Math.Between(-60, 60), angle: Phaser.Math.Between(-360, 360), duration: Phaser.Math.Between(2600, 4600), onComplete: () => p.destroy() });
      },
    });
  }

  private buildSubmit(): void {
    const g = this.add.graphics().setDepth(5);
    panel(g, W / 2 - 330, 346, 660, 176, C.red);
    mkText(this, W / 2, 362, 'In die Bestenliste eintragen', { size: 14, weight: '600', color: '#c9ced5', origin: [0.5, 0] }).setDepth(6);

    const input = document.createElement('input');
    input.className = 'name-input';
    input.maxLength = 16;
    input.placeholder = 'Dein Name';
    input.value = lastName();
    input.autocomplete = 'off';
    const dom = this.add.dom(W / 2 - 90, 412, input).setDepth(7);
    const status = mkText(this, W / 2, 446, remoteConfigured() ? '' : 'Bestenliste läuft lokal (kein Online-Dienst konfiguriert).', { size: 12, color: '#9aa3ae', origin: [0.5, 0] }).setDepth(6);

    button(this, W / 2 + 200, 412, 'Eintragen', async () => {
      if (this.submitted) return;
      const name = sanitizeName(input.value);
      if (!name) { status.setText('Bitte einen Namen eingeben.').setColor('#ff4d5e'); return; }
      this.submitted = true;
      status.setText('Sende …').setColor('#9aa3ae');
      const res = await submitScore(name, run.totalMs, { wrong_guesses: run.wrong, interruptions: run.interruptions });
      if (!res.data) { this.submitted = false; status.setText(`Nicht eingetragen: ${res.error ?? 'Fehler'}`).setColor('#ff4d5e'); return; }
      Sfx.play('success');
      status.setText(res.source === 'remote' ? 'Eingetragen in die gemeinsame Bestenliste!' : 'Lokal eingetragen.').setColor('#2ecc71');
    }, { w: 170, h: 46, fill: C.red, depth: 7 });

    const leave = (scene: string, data?: object): void => { dom.destroy(); this.scene.start(scene, data); };
    button(this, W / 2 - 210, 488, 'Neuer Run', () => { run.reset(); leave('Level', { index: 0 }); }, { w: 180, h: 40, fill: C.panel2, size: 14, depth: 7 });
    button(this, W / 2, 488, 'Ergebnis teilen', () => void this.share(status), { w: 200, h: 40, fill: C.white, size: 14, depth: 7 });
    button(this, W / 2 + 210, 488, 'Bestenliste', () => leave('Highscore'), { w: 180, h: 40, fill: C.panel2, size: 14, depth: 7 });
  }

  /** Teilt das Ergebnis (Teilen-Dialog am Handy, sonst Zwischenablage). */
  private async share(status: Phaser.GameObjects.Text): Promise<void> {
    const text = `THE RUMSTUTTERER: alle Bugs in ${formatTime(run.totalMs, true)} gefunden. Schlag das! ${location.href.split('#')[0]}`;
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      status.setText('Ergebnis in die Zwischenablage kopiert.').setColor('#2ecc71');
    } catch { /* abgebrochen */ }
  }
}
