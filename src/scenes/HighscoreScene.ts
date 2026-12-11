import Phaser from 'phaser';
import { C, H, W, setupCamera } from '../config/game';
import { fetchTop } from '../core/Highscore';
import { Music } from '../core/Music';
import { formatTime } from '../core/RunState';
import { button, mkText, panel } from '../ui/text';

export class HighscoreScene extends Phaser.Scene {
  constructor() { super('Highscore'); }

  create(): void {
    setupCamera(this);
    Music.play('menu');
    this.cameras.main.fadeIn(250, 14, 16, 19);
    const g = this.add.graphics();
    panel(g, 150, 22, W - 300, H - 44, C.red);
    mkText(this, W / 2, 44, 'BESTENLISTE', { font: 'title', size: 22, weight: '800', origin: [0.5, 0] });
    mkText(this, W / 2, 78, 'Kürzeste Gesamtzeit gewinnt', { size: 14, color: '#9aa3ae', origin: [0.5, 0] });
    const status = mkText(this, W / 2, 230, 'Lade …', { size: 18, color: '#9aa3ae', origin: [0.5, 0] });

    void fetchTop(10).then((res) => {
      if (!this.scene.isActive()) return;
      status.destroy();
      const src = res.source === 'remote' ? 'Gemeinsame Online-Liste' : 'Lokale Liste (dieser Browser)';
      mkText(this, W / 2, H - 104, res.error ? `${src} · Online-Dienst nicht erreichbar` : src, { size: 12, color: '#6f7784', origin: [0.5, 0] });
      if (!res.data.length) { mkText(this, W / 2, 220, 'Noch keine Einträge.\nSei der Erste!', { size: 20, align: 'center', origin: [0.5, 0] }); return; }
      res.data.forEach((e, i) => {
        const y = 112 + i * 30;
        const col = i === 0 ? '#ffc53d' : i < 3 ? '#ffffff' : '#c9ced5';
        mkText(this, 200, y, `${i + 1}.`, { font: 'title', size: 14, weight: '800', color: col });
        mkText(this, 250, y, e.name, { size: 17, weight: '600', color: col });
        mkText(this, 620, y, formatTime(e.time_ms, true), { font: 'title', size: 15, color: col, origin: [1, 0] });
        mkText(this, 780, y + 2, new Date(e.created_at).toLocaleDateString('de-DE'), { size: 13, color: '#6f7784', origin: [1, 0] });
      });
    });
    button(this, W / 2, H - 58, 'Zurück', () => this.scene.start('Menu'), { w: 200, fill: C.white });
  }
}
