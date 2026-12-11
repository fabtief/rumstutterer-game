import Phaser from 'phaser';
import { PixelArt } from '../art/pixel';
import { PX } from '../config/game';
import { A, K, andon, doorOpener, drawDoors, drawFar, duck, farWidth, hallBase, operatorDesk, placeLayers, sparkle, symptom } from './common';
import type { SetDef, SetHandle } from './types';

/** Level 4 – Karosseriebau Pickup: Schweißroboter fährt wild umher; Fehler im Programm (Laptop → Breakpoint). */
const AW = 1200;
const DOORS = [40, 312, 812, 1160];
const CELL = { x0: 360, x1: 760 };
const CELL2 = { x0: 880, x1: 1120 };

function truck(scene: Phaser.Scene): void {
  // Kantiger Edelstahl-Pickup im Rohbau (angedeutet)
  const t = new PixelArt(scene, 'truck_body', 150, 46);
  const S = 0xc9d0d8, D = 0x9aa3ae, L = 0xeef2f6;
  t.ctx.fillStyle = '#c9d0d8';
  t.ctx.beginPath(); [[2, 40], [2, 28], [26, 22], [62, 6], [80, 6], [146, 22], [148, 40]].forEach(([x, y], i) => (i ? t.ctx.lineTo(x, y) : t.ctx.moveTo(x, y))); t.ctx.closePath(); t.ctx.fill();
  t.line(26, 22, 62, 6, L, 1).line(80, 6, 146, 22, L, 1);
  t.r(2, 34, 146, 6, D);
  t.ctx.fillStyle = '#1a1f28';
  t.ctx.beginPath(); [[34, 22], [62, 9], [78, 9], [96, 14], [96, 22]].forEach(([x, y], i) => (i ? t.ctx.lineTo(x, y) : t.ctx.moveTo(x, y))); t.ctx.closePath(); t.ctx.fill();
  t.r(64, 10, 1, 24, D).r(97, 12, 1, 24, D);
  t.circle(30, 40, 7, 0x1a1f28); t.circle(120, 40, 7, 0x1a1f28);
  t.r(24, 40, 13, 3, 0x1a1f28).r(114, 40, 13, 3, 0x1a1f28);
  t.r(2, 30, 6, 2, 0xffffff).r(142, 28, 6, 2, 0xe31937);
  t.done();
  void S;
}

function draw(scene: Phaser.Scene): void {
  const a = new PixelArt(scene, 'bs_main', AW, 270);
  hallBase(a, { wall: 0xdde2e8, wallS: 0xc6ccd5, kick: 0xa9b1bc, floor: 0x4a505c, floorS: 0x535a67 });
  drawDoors(a, DOORS);
  a.r(80, 100, 200, 14, 0x111316).text(86, 103, 'BODY SHOP · PICKUP', 0xffffff, 8);
  [CELL, CELL2].forEach((c) => {
    a.r(c.x0, 100, c.x1 - c.x0, K.FLOOR - 100, 0xe9edf2).r(c.x0, 100, c.x1 - c.x0, 4, 0x9aa5b4);
    a.r(c.x0 + 20, 186, c.x1 - c.x0 - 40, 8, 0x3a404c).r(c.x0 + 30, 194, 8, 20, 0x3a404c).r(c.x1 - 38, 194, 8, 20, 0x3a404c);
    a.r(c.x0 + 10, 204, c.x1 - c.x0 - 20, 4, 0x56607a); // Roboterschiene
  });
  a.text(CELL.x0 + 8, 106, 'ZELLE 1', 0x56607a, 6);
  a.text(CELL2.x0 + 8, 106, 'ZELLE 2', 0x56607a, 6);
  a.done();

  // Schutzzaun (vor dem Inhalt)
  [CELL, CELL2].forEach((c, i) => {
    const w = c.x1 - c.x0;
    const f = new PixelArt(scene, `bs_fence${i}`, w, 96);
    f.ctx.globalAlpha = 0.28;
    for (let y = 0; y < 92; y += 4) f.r(0, y, w, 1, 0x56607a);
    for (let x = 0; x < w; x += 4) f.r(x, 0, 1, 92, 0x56607a);
    f.ctx.globalAlpha = 1;
    for (let x = 0; x <= w; x += 50) f.r(Math.min(x, w - 4), 0, 4, 96, 0xffc53d);
    f.r(0, 0, w, 3, 0xffc53d).r(0, 92, w, 4, 0x3a404c);
    f.done();
  });

  // Laptop auf Stehtisch
  const l = new PixelArt(scene, 'bs_laptop', 30, 46);
  l.r(13, 20, 4, 26, 0x3a404c).r(6, 42, 18, 4, 0x3a404c).r(2, 18, 26, 3, 0x56607a);
  l.r(5, 2, 20, 14, 0x2a2e35).r(6, 3, 18, 12, 0x0d1117).r(4, 16, 22, 2, 0xaab6c4);
  [[8, 5, 9, 0x79c0ff], [8, 7, 12, 0xc9d1d9], [8, 9, 7, 0xff7b72], [8, 11, 10, 0xc9d1d9]].forEach(([x, y, w, c]) => l.r(x, y, w, 1, c));
  l.done();
  truck(scene);
}

export const bodyshop: SetDef = {
  build(scene): SetHandle {
    const worldWidth = A(AW);
    drawFar(scene, 'bs_far', farWidth(worldWidth), 'hall');
    draw(scene);
    placeLayers(scene, 'bs_far', 'bs_main');

    let stopped = false, fixed = false, t = 0, frameT = 0, calmT = 0, calmF = 0;
    scene.add.image(A((CELL.x0 + CELL.x1) / 2), A(188), 'truck_body').setOrigin(0.5, 1).setScale(PX).setDepth(1);
    scene.add.image(A((CELL2.x0 + CELL2.x1) / 2), A(188), 'truck_body').setOrigin(0.5, 1).setScale(PX).setDepth(1);
    const robot = scene.add.image(A(CELL.x0 + 60), A(206), 'weld_0').setOrigin(0.5, 1).setScale(PX * 1.2).setDepth(2);
    const robot2 = scene.add.image(A(CELL2.x0 + 40), A(206), 'weld_idle').setOrigin(0.5, 1).setScale(PX * 1.2).setDepth(2);
    scene.add.image(A(CELL.x0), A(K.FLOOR), 'bs_fence0').setOrigin(0, 1).setScale(PX).setDepth(3);
    scene.add.image(A(CELL2.x0), A(K.FLOOR), 'bs_fence1').setOrigin(0, 1).setScale(PX).setDepth(3);
    scene.add.image(A(778), A(K.FRONT), 'bs_laptop').setOrigin(0, 1).setScale(PX).setDepth(5);

    const sparks = scene.add.particles(0, 0, 'px', {
      speedX: { min: -180, max: 180 }, speedY: { min: -200, max: 20 }, gravityY: 500, scale: { min: 2, max: 3 },
      lifespan: 600, tint: [0xffe08a, 0xffffff, 0xff7a1a], frequency: 30, quantity: 2,
    }).setDepth(2.5);
    const sparks2 = scene.add.particles(0, 0, 'px', {
      speedX: { min: -60, max: 60 }, speedY: { min: -90, max: 0 }, gravityY: 400, scale: 2,
      lifespan: 400, tint: [0xffe08a, 0xffffff], frequency: 120,
    }).setDepth(2.5);
    const lamp = andon(scene, A(CELL.x1 - 6), A(64));
    lamp(0, true);
    const lamp2 = andon(scene, A(CELL2.x1 - 6), A(64));
    lamp2(2, false);
    const symX = A(793), symY = A(K.FRONT - 74);
    const removeSym = symptom(scene, symX, symY, 'breakpoint');
    const deskObj = operatorDesk(scene, 150);
    const duckObj = duck(scene, 1140);
    const { doors, openDoor } = doorOpener(scene, DOORS);

    return {
      worldWidth, startX: 120, doors, openDoor,
      faultPoint: { x: symX, y: symY - 40 },
      objects: [
        deskObj,
        { id: 'robot', label: 'Schweißroboter', x: A((CELL.x0 + CELL.x1) / 2), w: A(400), top: A(100) },
        { id: 'laptop', label: 'Roboter-Laptop', x: A(793), w: A(30), top: A(K.FRONT - 46) },
        { id: 'cell2', label: 'Zelle 2', x: A((CELL2.x0 + CELL2.x1) / 2), w: A(220), top: A(100) },
        duckObj,
      ],
      update(dt) {
        if (stopped) return;
        t += dt;
        frameT += dt;
        if (!fixed) {
          // wild: hin und her rasen, Posen wechseln, Funken überall
          robot.x = A(CELL.x0 + 200) + Math.sin(t / 180) * A(150) + Math.sin(t / 47) * A(10);
          if (frameT > 80) { frameT = 0; robot.setTexture(`weld_${Phaser.Math.Between(0, 5)}`); robot.setFlipX(Math.random() < 0.3); }
          sparks.setPosition(robot.x + A(14), robot.y - A(44));
        } else {
          robot.x = Phaser.Math.Linear(robot.x, A(CELL.x0 + 200), 0.05);
          if (frameT > 260) { frameT = 0; robot.setTexture(`weld_${[0, 3, 0, 1][Math.floor(t / 260) % 4]}`); robot.setFlipX(false); }
          sparks.setPosition(robot.x + A(14), robot.y - A(44));
        }
        calmT += dt;
        if (calmT > 300) { calmT = 0; calmF = (calmF + 1) % 4; robot2.setTexture(`weld_${[0, 3, 0, 1][calmF]}`); }
        sparks2.setPosition(robot2.x + A(14), robot2.y - A(44));
      },
      setStopped(s) { stopped = s; [sparks, sparks2].forEach((e) => (s ? e.pause() : e.resume())); },
      effect() { /* keine */ },
      fix() {
        fixed = true;
        sparks.frequency = 140;
        lamp(2, false);
        removeSym();
        sparkle(scene, A((CELL.x0 + CELL.x1) / 2), A(150), A(380));
      },
    };
  },
};
