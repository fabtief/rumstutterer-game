import Phaser from 'phaser';
import { PixelArt } from '../art/pixel';
import { C, PX } from '../config/game';
import type { ToolId } from '../data/types';
import type { WorldObject } from './types';

/** Gemeinsame Maße im Grafik-Raster (Welt = Raster × PX). */
export const K = { WALL_TOP: 90, FLOOR: 214, RAIL: 206, FRONT: 236 };
export const A = (v: number): number => v * PX;

export interface HallStyle {
  wall: number; wallS: number; kick: number; floor: number; floorS: number;
  stripe?: number; columns?: boolean; pipes?: boolean; lamps?: boolean; panelStep?: number;
}

/** Hallenwand, Decke (Rohre, Kabeltrasse, Lampen) und Boden. */
export function hallBase(a: PixelArt, s: HallStyle): void {
  const W = a.w;
  if (s.pipes !== false) {
    a.r(0, 70, W, 2, 0x56647a);
    for (let x = 10; x < W; x += 60) a.r(x, 56, 1, 14, 0x56647a);
    a.r(0, 76, W, 4, 0x8e9db3).r(0, 76, W, 1, 0xc7d3e3).r(0, 82, W, 3, 0xb23a3a);
  }
  if (s.lamps !== false) for (let x = 40; x < W; x += 130) a.r(x + 7, 30, 1, 14, 0x56647a).r(x, 44, 16, 4, 0x2a2e35).r(x + 2, 48, 12, 1, 0xfff6c8);
  a.r(0, K.WALL_TOP - 2, W, 4, 0x5b6474);
  a.r(0, K.WALL_TOP + 2, W, K.FLOOR - K.WALL_TOP - 2, s.wall);
  for (let x = 0; x < W; x += s.panelStep ?? 40) a.r(x, K.WALL_TOP + 2, 1, K.FLOOR - K.WALL_TOP - 14, s.wallS);
  a.r(0, K.FLOOR - 12, W, 12, s.kick);
  for (let x = 0; x < W; x += 8) a.r(x, K.FLOOR - 12, 4, 2, s.wallS);
  if (s.columns !== false) for (let x = 160; x < W; x += 240) a.r(x, K.WALL_TOP + 2, 8, K.FLOOR - K.WALL_TOP - 2, 0xb7bfca).r(x, K.WALL_TOP + 2, 2, K.FLOOR - K.WALL_TOP - 2, 0xe6eaef);
  a.r(0, K.FLOOR, W, 270 - K.FLOOR, s.floor).r(0, K.FLOOR, W, 1, 0x6b7280);
  [226, 246, 258].forEach((y) => a.r(0, y, W, 1, s.floorS));
  for (let x = 0; x < W; x += 48) a.r(x, K.FLOOR + 1, 1, 270 - K.FLOOR, s.floorS);
  const st = s.stripe ?? 0xe0b23a;
  a.r(0, 228, W, 2, st).r(0, 262, W, 2, st);
}

/** Türen in der Hallenwand (Raster-x = linke Kante). */
export function drawDoors(a: PixelArt, xs: number[], frame = 0x3a404c, leaf = 0x8e97a5): void {
  xs.forEach((x) => {
    a.r(x - 2, 146, 30, K.FLOOR - 146, frame).r(x, 148, 26, K.FLOOR - 148, leaf).r(x + 12, 148, 2, K.FLOOR - 148, 0x6a7383);
    a.r(x + 4, 156, 6, 12, 0xbfe0f5).r(x + 16, 156, 6, 12, 0xbfe0f5);
    a.r(x + 4, 136, 18, 7, 0x1f9d55).text(x + 6, 137, '>>', 0xffffff, 6);
  });
}

/** Türen: Weltpositionen + kurzes Öffnen. */
export function doorOpener(scene: Phaser.Scene, xs: number[]): { doors: number[]; openDoor: (x: number) => void } {
  const doors = xs.map((x) => A(x + 13));
  return {
    doors,
    openDoor: (x) => {
      const ax = xs[doors.indexOf(x)];
      if (ax === undefined) return;
      const r = scene.add.rectangle(A(ax), A(148), A(26), A(K.FLOOR - 148), 0x0b0f17).setOrigin(0).setDepth(-19).setAlpha(0);
      scene.tweens.add({ targets: r, alpha: 1, duration: 200, yoyo: true, hold: 700, onComplete: () => r.destroy() });
    },
  };
}

/** Ferne Parallax-Ebene (Dach, Oberlichter oder Partydecke). */
export function drawFar(scene: Phaser.Scene, key: string, w: number, variant: 'hall' | 'dark' | 'party', label = 'CYBERFAB'): void {
  const a = new PixelArt(scene, key, w, 100);
  const base = variant === 'hall' ? 0x1b2230 : variant === 'dark' ? 0x10141c : 0x140f22;
  a.r(0, 0, w, 100, base);
  if (variant === 'hall') {
    for (let x = 8; x < w; x += 64) { a.r(x, 10, 48, 26, 0x2b3a52).dither(x, 10, 48, 26, 0x3f5878).r(x, 10, 48, 2, 0x56647a).r(x + 23, 10, 2, 26, 0x56647a); }
  } else if (variant === 'dark') {
    for (let x = 0; x < w; x += 40) a.r(x, 20, 30, 3, 0x26314a).r(x + 4, 23, 22, 1, 0x3b82f6);
  } else {
    for (let i = 0; i < 90; i++) a.p(Math.floor(Math.random() * w), Math.floor(Math.random() * 60), [0xffffff, 0xffc53d, 0x9fd3ff][i % 3]);
  }
  a.r(0, 40, w, 3, 0x56647a).r(0, 58, w, 3, 0x56647a);
  for (let x = 0; x < w; x += 32) { a.line(x, 43, x + 16, 58, 0x46536a, 2); a.line(x + 16, 58, x + 32, 43, 0x46536a, 2); }
  a.r(0, 70, w, 4, 0x3a4458);
  for (let x = 20; x < w; x += 120) a.r(x, 0, 8, 100, 0x2a3346);
  a.r(0, 76, w, 24, 0x2a3346);
  for (let x = 0; x < w; x += 18) a.r(x, 80, 10, 4, 0x3a4a64);
  a.text(Math.round(w / 2 - label.length * 8), 84, label, 0x46577a, 16);
  a.done();
}

/** Ebenen eines Sets platzieren (Fern- und Hauptebene). */
export function placeLayers(scene: Phaser.Scene, farKey: string, mainKey: string): void {
  scene.add.image(0, 0, farKey).setOrigin(0).setScale(PX).setScrollFactor(0.35).setDepth(-30);
  scene.add.image(0, 0, mainKey).setOrigin(0).setScale(PX).setDepth(-20);
}

export const farWidth = (worldWidth: number): number => Math.ceil(((worldWidth - 960) * 0.35 + 960) / PX);

/** Andon-Ampel (Weltkoordinaten oben-mittig). */
export function andon(scene: Phaser.Scene, x: number, y: number): (i: number, blink: boolean) => void {
  scene.add.rectangle(x, y, A(2), A(34), 0x2a2e35).setOrigin(0.5, 0).setDepth(3);
  const lamps = [C.red, C.yellow, C.green].map((c, i) => scene.add.rectangle(x, y + A(i * 8), A(6), A(7), c).setOrigin(0.5, 0).setDepth(3).setAlpha(0.2));
  let tw: Phaser.Tweens.Tween | undefined;
  return (i, blink) => {
    tw?.stop();
    lamps.forEach((l) => l.setAlpha(0.2));
    lamps[i].setAlpha(1);
    if (blink) tw = scene.tweens.add({ targets: lamps[i], alpha: 0.25, duration: 360, yoyo: true, repeat: -1 });
  };
}

/** Schwebende Sprechblase mit dem Symbol des passenden Werkzeugs. Gibt eine Entfernen-Funktion zurück. */
export function symptom(scene: Phaser.Scene, x: number, y: number, tool: ToolId | 'coffee'): () => void {
  if (!scene.textures.exists('sym_bubble')) {
    const s = new PixelArt(scene, 'sym_bubble', 22, 22);
    s.r(1, 0, 20, 18, 0x0b0f17).r(0, 1, 22, 16, 0x0b0f17).r(2, 1, 18, 16, 0xffffff).r(1, 2, 20, 14, 0xffffff);
    s.r(8, 18, 6, 2, 0x0b0f17).r(9, 18, 4, 1, 0xffffff).r(10, 20, 2, 2, 0x0b0f17);
    s.done();
  }
  const b = scene.add.image(x, y, 'sym_bubble').setScale(PX).setDepth(6);
  const i = scene.add.image(x, y - 4, `icon_${tool}`).setScale(PX).setDepth(6);
  scene.tweens.add({ targets: [b, i], y: '-=6', duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return () => scene.tweens.add({ targets: [b, i], alpha: 0, duration: 400, onComplete: () => { b.destroy(); i.destroy(); } });
}

/** Funkeln nach dem Fix. */
export function sparkle(scene: Phaser.Scene, x: number, y: number, w: number): void {
  const e = scene.add.particles(x, y, 'px', {
    x: { min: -w / 2, max: w / 2 }, y: { min: -60, max: 60 }, scale: { start: 3, end: 0 },
    alpha: { start: 1, end: 0 }, lifespan: 700, quantity: 3, frequency: 25, tint: [0xffffff, 0xffc53d],
  }).setDepth(6);
  scene.time.delayedCall(1100, () => e.stop());
}

/** Operator Desk mit PC, Monitoren und Nothalt-Pilz – steht in jedem Level (Insider-Gag). */
export function operatorDesk(scene: Phaser.Scene, ax: number): WorldObject {
  if (!scene.textures.exists('op_desk')) {
    const d = new PixelArt(scene, 'op_desk', 84, 48);
    d.r(2, 24, 58, 3, 0x5b6474).r(2, 27, 58, 1, 0x3a404c); // Tischplatte
    d.r(4, 28, 3, 20, 0x3a404c).r(55, 28, 3, 20, 0x3a404c);
    d.r(8, 30, 10, 18, 0x22262d).r(9, 32, 8, 1, 0x56607a).r(15, 42, 2, 2, 0x3ddc84); // PC
    d.r(16, 3, 22, 16, 0x1b1f26).r(18, 5, 18, 12, 0x123a5a); // Monitor links
    d.r(39, 3, 20, 16, 0x1b1f26).r(41, 5, 16, 12, 0x0f3a26); // Monitor rechts
    [[20, 7, 10, 0x5cff9a], [20, 10, 13, 0x9fd3ff], [20, 13, 7, 0xffc53d]].forEach(([x, y, l, c]) => d.r(x, y, l, 1, c));
    for (let i = 0; i < 4; i++) d.r(43 + i * 3, 15 - i * 2, 2, 2 + i * 2, 0x3ddc84);
    d.r(25, 19, 4, 5, 0x3a404c).r(47, 19, 4, 5, 0x3a404c);
    d.r(22, 22, 18, 2, 0x2a2e35); // Tastatur
    d.r(6, 20, 6, 4, 0xf2f4f7).r(7, 19, 4, 1, 0x7b4a2a); // Tasse
    d.r(2, 0, 30, 3, 0x111316).text(3, 0, 'OPERATOR DESK', 0xffffff, 4);
    d.r(68, 18, 12, 30, 0xffc53d).r(68, 18, 12, 2, 0xffe08a).r(70, 24, 8, 1, 0x1b1f26); // Nothalt-Säule
    d.r(66, 11, 16, 7, 0xc4141c).r(68, 8, 12, 4, 0xe31937).r(70, 8, 4, 1, 0xff8a8a);
    d.done();
  }
  scene.add.image(A(ax), A(K.FRONT), 'op_desk').setOrigin(0, 1).setScale(PX).setDepth(5);
  return { id: 'desk', label: 'Operator Desk', x: A(ax + 40), w: A(84), top: A(K.FRONT - 48) };
}

/** Kaffeeautomat im Vordergrund. */
export function coffeeMachine(scene: Phaser.Scene, ax: number, broken = true): WorldObject {
  const key = broken ? 'coffee_broken' : 'coffee_ok';
  if (!scene.textures.exists(key)) {
    const k = new PixelArt(scene, key, 26, 46);
    k.r(0, 0, 26, 46, 0x2a2e35).r(0, 0, 26, 2, 0x4a5262).r(3, 4, 20, 10, 0x111316);
    if (broken) k.text(4, 6, 'E42', C.red, 6); else k.text(4, 6, 'BRAU', 0x3ddc84, 5);
    k.r(4, 16, 18, 3, 0x6b3e1f).text(5, 16, 'COFFEE', 0xffe08a, 3);
    k.r(5, 22, 16, 16, 0x3a404c).r(10, 30, 6, 7, 0xf2f4f7).r(3, 42, 20, 4, 0x1b1f26);
    k.done();
  }
  scene.add.image(A(ax), A(K.FRONT), key).setOrigin(0, 1).setScale(PX).setDepth(5);
  return { id: 'coffee', label: 'Kaffeeautomat', x: A(ax + 13), w: A(30), top: A(K.FRONT - 46) };
}

/** Quietscheente (Easter Egg). */
export function duck(scene: Phaser.Scene, ax: number, ay = K.FRONT): WorldObject {
  scene.add.image(A(ax), A(ay), 'duck').setOrigin(0.5, 1).setScale(PX).setDepth(5);
  return { id: 'duck', label: 'Quietscheente', x: A(ax), w: A(24), top: A(ay - 10) };
}
