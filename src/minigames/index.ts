import Phaser from 'phaser';
import { C } from '../config/game';
import { buzz, Sfx } from '../core/Sfx';
import type { Minigame } from '../data/types';
import type { Modal } from '../ui/Modal';
import { button, hitArea, mkText } from '../ui/text';

export interface MinigameCallbacks { correct(): void; wrong(): void }

/** Platzbedarf des Inhaltsbereichs je Minispiel-Typ. */
export function minigameHeight(m: Minigame): number {
  if (m.type === 'trace') return m.lines.length * 52 + 4;
  if (m.type === 'compare') return m.rows.length * 46 + 36;
  if (m.type === 'cables') return 230;
  if (m.type === 'code') return m.lines.length * 40 + 8;
  return 150;
}

export function runMinigame(scene: Phaser.Scene, modal: Modal, m: Minigame, cb: MinigameCallbacks): void {
  if (m.type === 'trace') trace(scene, modal, m, cb);
  else if (m.type === 'compare') compare(scene, modal, m, cb);
  else if (m.type === 'cables') cables(scene, modal, m, cb);
  else if (m.type === 'code') code(scene, modal, m, cb);
  else timing(scene, modal, m, cb);
}

/** Feedback auf einer Zeile: grün bei Treffer, rot bei Fehlgriff. */
function flash(scene: Phaser.Scene, modal: Modal, x: number, y: number, w: number, h: number, ok: boolean): void {
  const r = scene.add.rectangle(x, y, w, h, ok ? C.green : C.red, 0.35).setOrigin(0);
  modal.add(r);
  scene.tweens.add({ targets: r, alpha: 0, duration: 500, onComplete: () => r.destroy() });
}

// ------------------------------------------------------------------ Trace (Scope)
function trace(scene: Phaser.Scene, modal: Modal, m: Extract<Minigame, { type: 'trace' }>, cb: MinigameCallbacks): void {
  const { x, y, w } = modal.content;
  const rowH = 52, labelW = 86, valW = 92;
  const gx = x + labelW, gw = w - labelW - valW;
  const g = scene.add.graphics();
  modal.add(g);
  const vals: Phaser.GameObjects.Text[] = [];
  const N = 90;
  const hist = m.lines.map((l) => new Array<number>(N).fill(l.value));
  let done = false;

  m.lines.forEach((l, i) => {
    const ry = y + i * rowH;
    modal.add(mkText(scene, x, ry + rowH / 2 - 2, l.label, { size: 15, weight: '600', origin: [0, 0.5] }));
    const v = mkText(scene, x + w, ry + rowH / 2 - 2, '', { size: 15, color: '#9aa3ae', origin: [1, 0.5] });
    vals.push(v);
    modal.add(v);
    const z = hitArea(scene, x, ry, w, rowH - 6);
    z.on('pointerup', () => {
      if (done) return;
      if (i === m.bad) { done = true; flash(scene, modal, x, ry, w, rowH - 6, true); Sfx.play('ok'); scene.time.delayedCall(450, () => cb.correct()); }
      else { flash(scene, modal, x, ry, w, rowH - 6, false); Sfx.play('err'); buzz(80); cb.wrong(); }
    });
    modal.add(z);
  });

  let acc = 0, frame = 0;
  modal.tick((_t, dt) => {
    acc += dt;
    if (acc < 50) return;
    acc = 0; frame++;
    hist.forEach((h, i) => {
      const base = m.lines[i].value;
      let v = base + (Math.random() - 0.5) * 0.25;
      if (i === m.bad && frame % 40 > 22 && frame % 40 < 34) v = m.badValue + (Math.random() - 0.5) * 0.6;
      h.shift(); h.push(v);
    });
    g.clear();
    const max = Math.max(m.badValue * 1.15, ...m.lines.map((l) => l.value * 2));
    hist.forEach((h, i) => {
      const ry = y + i * rowH;
      g.fillStyle(0x0b0d10, 1).fillRect(gx, ry, gw, rowH - 8);
      g.lineStyle(1, 0x2a3038, 1).lineBetween(gx, ry + (rowH - 8) / 2, gx + gw, ry + (rowH - 8) / 2);
      g.lineStyle(2, i === m.bad ? 0xff4d5e : 0x5ad1ff, 1);
      g.beginPath();
      h.forEach((v, k) => {
        const px = gx + (k / (N - 1)) * gw;
        const py = ry + rowH - 12 - (v / max) * (rowH - 16);
        if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
      });
      g.strokePath();
      vals[i].setText(`${h[N - 1].toFixed(1).replace('.', ',')} ${m.unit}`);
    });
  });
}

// ------------------------------------------------------------------ Backup-Vergleich
function compare(scene: Phaser.Scene, modal: Modal, m: Extract<Minigame, { type: 'compare' }>, cb: MinigameCallbacks): void {
  const { x, y, w } = modal.content;
  const rowH = 46;
  const c1 = x + 8, c2 = x + w * 0.52, c3 = x + w * 0.78;
  modal.add(mkText(scene, c1, y, 'Parameter', { size: 13, color: '#9aa3ae' }));
  modal.add(mkText(scene, c2, y, 'Backup (Soll)', { size: 13, color: '#9aa3ae' }));
  modal.add(mkText(scene, c3, y, 'Anlage (Ist)', { size: 13, color: '#9aa3ae' }));
  let done = false;
  const g = scene.add.graphics();
  modal.add(g);
  m.rows.forEach((r, i) => {
    const ry = y + 28 + i * rowH;
    g.fillStyle(i % 2 ? 0x1c2026 : 0x20252c, 1).fillRect(x, ry, w, rowH - 6);
    modal.add(mkText(scene, c1, ry + (rowH - 6) / 2, r.label, { size: 16, origin: [0, 0.5] }));
    modal.add(mkText(scene, c2, ry + (rowH - 6) / 2, r.soll, { size: 16, color: '#cfd6de', origin: [0, 0.5] }));
    modal.add(mkText(scene, c3, ry + (rowH - 6) / 2, r.ist, { size: 16, color: '#cfd6de', origin: [0, 0.5] }));
    const z = hitArea(scene, x, ry, w, rowH - 6);
    z.on('pointerup', () => {
      if (done) return;
      if (r.soll !== r.ist) { done = true; flash(scene, modal, x, ry, w, rowH - 6, true); Sfx.play('ok'); scene.time.delayedCall(450, () => cb.correct()); }
      else { flash(scene, modal, x, ry, w, rowH - 6, false); Sfx.play('err'); buzz(80); cb.wrong(); }
    });
    modal.add(z);
  });
}

// ------------------------------------------------------------------ Breakpoint-Timing
function timing(scene: Phaser.Scene, modal: Modal, m: Extract<Minigame, { type: 'timing' }>, cb: MinigameCallbacks): void {
  const { x, y, w } = modal.content;
  const n = m.states.length;
  const segW = w / n;
  const g = scene.add.graphics();
  modal.add(g);
  m.states.forEach((s, i) => {
    g.fillStyle(i % 2 ? 0x22272e : 0x1b1f25, 1).fillRect(x + i * segW, y, segW, 48);
    modal.add(mkText(scene, x + i * segW + segW / 2, y + 24, s, { size: 13, weight: '600', origin: [0.5, 0.5], wrap: segW - 8, align: 'center' }));
  });
  g.lineStyle(2, C.line, 1).strokeRect(x, y, w, 48);
  const cursor = scene.add.rectangle(x, y - 6, 4, 60, C.yellow).setOrigin(0.5, 0);
  modal.add(cursor);
  let pos = 0, dir = 1, done = false;
  const speed = w / 1700;
  modal.tick((_t, dt) => {
    if (done) return;
    pos += dir * speed * dt;
    if (pos > w) { pos = w; dir = -1; }
    if (pos < 0) { pos = 0; dir = 1; }
    cursor.x = x + pos;
  });
  modal.add(button(scene, x + w / 2, y + 108, 'Breakpoint!', () => {
    if (done) return;
    const seg = Math.min(n - 1, Math.floor(pos / segW));
    if (seg === m.bad) { done = true; flash(scene, modal, x + seg * segW, y, segW, 48, true); Sfx.play('ok'); scene.time.delayedCall(450, () => cb.correct()); }
    else { flash(scene, modal, x + seg * segW, y, segW, 48, false); Sfx.play('err'); buzz(80); cb.wrong(); }
  }, { w: 240, fill: C.red }));
}

// ------------------------------------------------------------------ Kabel (Service kennt die Belegung)
function cables(scene: Phaser.Scene, modal: Modal, m: Extract<Minigame, { type: 'cables' }>, cb: MinigameCallbacks): void {
  const { x, y, w } = modal.content;
  const g = scene.add.graphics();
  modal.add(g);
  // Hotline-Zettel
  g.fillStyle(0xfff3b0, 1).fillRect(x, y, w, 52);
  g.fillStyle(0xffc53d, 1).fillRect(x, y, 6, 52);
  modal.add(mkText(scene, x + 16, y + 6, m.hotline, { size: 14, color: '#3a2a00', wrap: w - 28 }));
  // Switch mit Ports
  const n = m.ports.length;
  const top = y + 70;
  g.fillStyle(0x1b1f26, 1).fillRect(x, top, w, 150);
  g.fillStyle(0x2a2e35, 1).fillRect(x + 6, top + 6, w - 12, 8);
  const pw = (w - 40) / n;
  let done = false;
  m.ports.forEach((p, i) => {
    const px = x + 20 + i * pw + pw / 2;
    g.fillStyle(0x0b0f17, 1).fillRect(px - 16, top + 26, 32, 24);
    g.fillStyle(0x3ddc84, 1).fillRect(px - 12, top + 22, 6, 3);
    // Kabel nach unten
    g.fillStyle(p.color, 1).fillRect(px - 10, top + 30, 20, 14).fillRect(px - 5, top + 44, 10, 70);
    g.fillStyle(0x000000, 0.25).fillRect(px + 2, top + 44, 3, 70);
    modal.add(mkText(scene, px, top + 128, String(i + 1), { font: 'title', size: 14, origin: [0.5, 0.5] }));
    const z = hitArea(scene, px - pw / 2 + 4, top + 16, pw - 8, 124);
    z.on('pointerup', () => {
      if (done) return;
      if (i === m.bad) { done = true; flash(scene, modal, px - pw / 2 + 4, top + 16, pw - 8, 124, true); Sfx.play('ok'); scene.time.delayedCall(450, () => cb.correct()); }
      else { flash(scene, modal, px - pw / 2 + 4, top + 16, pw - 8, 124, false); Sfx.play('err'); buzz(80); cb.wrong(); }
    });
    modal.add(z);
  });
}

// ------------------------------------------------------------------ Code (Breakpoint auf die falsche Zeile)
function code(scene: Phaser.Scene, modal: Modal, m: Extract<Minigame, { type: 'code' }>, cb: MinigameCallbacks): void {
  const { x, y, w } = modal.content;
  const rowH = 40;
  const g = scene.add.graphics();
  modal.add(g);
  g.fillStyle(0x0d1117, 1).fillRect(x, y, w, m.lines.length * rowH + 8);
  let done = false;
  m.lines.forEach((line, i) => {
    const ry = y + 4 + i * rowH;
    g.fillStyle(0x161b22, 1).fillRect(x + 4, ry, 34, rowH - 4);
    modal.add(mkText(scene, x + 21, ry + rowH / 2 - 2, String(i + 1), { size: 14, color: '#6e7681', origin: [0.5, 0.5] }));
    const col = i === m.bad ? '#ff7b72' : '#c9d1d9';
    modal.add(mkText(scene, x + 50, ry + rowH / 2 - 2, line, { size: 15, color: col, origin: [0, 0.5] }));
    const z = hitArea(scene, x, ry, w, rowH - 4);
    z.on('pointerup', () => {
      if (done) return;
      const dot = scene.add.circle(x + 21, ry + rowH / 2 - 2, 9, C.red);
      modal.add(dot);
      if (i === m.bad) { done = true; flash(scene, modal, x, ry, w, rowH - 4, true); Sfx.play('freeze'); scene.time.delayedCall(700, () => cb.correct()); }
      else { flash(scene, modal, x, ry, w, rowH - 4, false); Sfx.play('err'); buzz(80); cb.wrong(); scene.time.delayedCall(500, () => dot.destroy()); }
    });
    modal.add(z);
  });
}
