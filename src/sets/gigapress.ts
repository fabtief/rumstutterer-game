import Phaser from 'phaser';
import { PixelArt } from '../art/pixel';
import { Sfx } from '../core/Sfx';
import { PX } from '../config/game';
import { A, K, andon, coffeeMachine, doorOpener, drawDoors, drawFar, duck, farWidth, hallBase, operatorDesk, placeLayers, sparkle, symptom } from './common';
import type { SetDef, SetHandle } from './types';

/** Level 2 – Gigapress: presst viel zu schnell, alle Teile sind Schrott (falsche Konfiguration → Backup). */
const AW = 1200;
const DOORS = [40, 300, 780, 1150];
const PRESS = { x0: 340, x1: 720, table: 170 };
const RAM_UP = 92, RAM_DOWN = 126;

function draw(scene: Phaser.Scene): void {
  const a = new PixelArt(scene, 'gp_main', AW, 270);
  hallBase(a, { wall: 0xcfd5dd, wallS: 0xb9c0ca, kick: 0x9aa3ae, floor: 0x474d58, floorS: 0x515865 });
  drawDoors(a, DOORS);
  a.r(14, 100, 158, 14, 0x111316).text(20, 103, 'CASTING · GIGAPRESS', 0xffffff, 8);

  // Schmelzofen
  a.r(90, 120, 140, K.FLOOR - 120, 0x5a3a30).r(90, 120, 140, 4, 0x7a5040);
  a.r(196, 40, 20, 80, 0x4a3028).r(192, 36, 28, 6, 0x3a2420);
  a.r(110, 150, 100, 28, 0x2b1a14).dither(112, 152, 96, 24, 0xff7a1a).r(112, 162, 96, 4, 0xffd08a);
  a.text(104, 128, 'OFEN 700°C', 0xffd08a, 8);

  // Gigapress
  const p = PRESS;
  a.r(p.x0, 182, p.x1 - p.x0, K.FLOOR - 182, 0x3a404c);
  for (let x = p.x0; x < p.x1; x += 12) a.r(x, 182, 6, 4, 0xffc53d).r(x + 6, 182, 6, 4, 0x1b1f26);
  a.r(p.x0 + 60, p.table, p.x1 - p.x0 - 120, 12, 0x8e9db3).r(p.x0 + 60, p.table, p.x1 - p.x0 - 120, 2, 0xc7d3e3);
  [[p.x0 + 12, p.x0 + 52], [p.x1 - 52, p.x1 - 12]].forEach(([x0, x1]) => {
    a.r(x0, 64, x1 - x0, 118, 0x6a7383).r(x0, 64, 6, 118, 0x9aa5b4).r(x1 - 6, 64, 6, 118, 0x4a5262);
    a.r(x0 + 14, 80, 4, 90, 0x3b82f6).r(x0 + 24, 80, 4, 90, 0xe31937);
  });
  a.r(p.x0, 40, p.x1 - p.x0, 28, 0x56607a).r(p.x0, 40, p.x1 - p.x0, 3, 0x8e9db3);
  a.text(p.x0 + 110, 49, 'GIGAPRESS 6100 t', 0xffffff, 8);
  [450, 590].forEach((x) => a.r(x, 68, 40, 22, 0x4a5262).r(x + 14, 68, 12, 26, 0x9aa5b4));
  [p.x0 - 6, p.x1 + 2].forEach((x) => { a.r(x, 120, 4, 94, 0x2a2e35); for (let y = 126; y < 210; y += 10) a.r(x + 1, y, 2, 2, 0xe31937); });

  // Ausgabeband
  a.r(p.x1, K.RAIL, 270, 6, 0x2c313a).r(p.x1, K.RAIL, 270, 1, 0x5b6474);
  for (let x = p.x1 + 4; x < p.x1 + 268; x += 10) a.r(x, K.RAIL + 2, 4, 2, 0x8e9db3);
  for (let x = p.x1 + 10; x < p.x1 + 270; x += 40) a.r(x, K.RAIL + 6, 3, K.FLOOR - K.RAIL - 6, 0x3a404c);
  a.done();

  // Stößel mit Oberwerkzeug
  const r = new PixelArt(scene, 'gp_ram', 260, 44);
  r.r(0, 0, 260, 34, 0x6a7383).r(0, 0, 260, 3, 0x9aa5b4);
  for (let x = 10; x < 260; x += 30) r.r(x, 6, 4, 24, 0x56607a);
  r.r(20, 34, 220, 10, 0x2a2e35).r(40, 40, 180, 4, 0x1b1f26);
  r.done();

  // Teile
  const scrap = new PixelArt(scene, 'part_scrap', 40, 16);
  scrap.ctx.fillStyle = '#8e97a5';
  scrap.ctx.beginPath(); [[2, 14], [6, 6], [12, 9], [16, 2], [22, 8], [28, 3], [33, 10], [38, 6], [38, 14]].forEach(([x, y], i) => (i ? scrap.ctx.lineTo(x, y) : scrap.ctx.moveTo(x, y))); scrap.ctx.closePath(); scrap.ctx.fill();
  scrap.line(8, 12, 14, 7, 0x4a5262, 1).line(24, 13, 30, 6, 0x4a5262, 1).r(2, 13, 36, 2, 0x5b6474);
  scrap.done();
  const good = new PixelArt(scene, 'part_good', 40, 16);
  good.r(2, 4, 36, 10, 0xdfe6ef).r(2, 4, 36, 2, 0xffffff).r(6, 7, 8, 5, 0x9aa5b4).r(16, 7, 8, 5, 0x9aa5b4).r(26, 7, 8, 5, 0x9aa5b4).r(2, 12, 36, 2, 0xb7c0cc);
  good.done();

  // Schrottcontainer
  ['gp_bin', 'gp_bin_ok'].forEach((key, i) => {
    const b = new PixelArt(scene, key, 90, 40);
    b.r(0, 4, 90, 36, i ? 0x2f8a4f : 0xffc53d).r(0, 4, 90, 3, i ? 0x5cd48a : 0xffe08a).r(6, 12, 78, 20, i ? 0x237040 : 0xe0a820);
    b.text(i ? 12 : 16, 18, i ? 'GUTTEILE' : 'SCHROTT', i ? 0xffffff : 0x1b1f26, 8);
    b.r(0, 0, 4, 6, 0x3a404c).r(86, 0, 4, 6, 0x3a404c);
    b.done();
  });
}

export const gigapress: SetDef = {
  build(scene): SetHandle {
    const worldWidth = A(AW);
    drawFar(scene, 'gp_far', farWidth(worldWidth), 'hall');
    draw(scene);
    placeLayers(scene, 'gp_far', 'gp_main');

    let stopped = false, fixed = false, t = 0, lastDown = false;
    const ram = scene.add.image(A(PRESS.x0 + 60), A(RAM_UP), 'gp_ram').setOrigin(0).setScale(PX).setDepth(2);
    const bin = scene.add.image(A(985), A(K.FLOOR), 'gp_bin').setOrigin(0, 1).setScale(PX).setDepth(3);
    const parts: { img: Phaser.GameObjects.Image; falling: boolean }[] = [];
    const sparks = scene.add.particles(A(530), A(PRESS.table), 'px', {
      speedX: { min: -160, max: 160 }, speedY: { min: -140, max: -20 }, gravityY: 400, scale: { min: 2, max: 3 },
      lifespan: 500, tint: [0xffe08a, 0xff7a1a], emitting: false,
    }).setDepth(4);
    const lamp = andon(scene, A(PRESS.x1 + 8), A(18));
    lamp(0, true);
    const symX = A(530), symY = A(20);
    const removeSym = symptom(scene, symX, symY, 'backup');
    const deskObj = operatorDesk(scene, 840);
    const coffeeObj = coffeeMachine(scene, 250);
    const duckObj = duck(scene, PRESS.x1 - 20, 40);
    const { doors, openDoor } = doorOpener(scene, DOORS);

    const spawnPart = (): void => {
      const img = scene.add.image(A(530), A(K.RAIL + 2), fixed ? 'part_good' : 'part_scrap').setOrigin(0.5, 1).setScale(PX).setDepth(1.5);
      parts.push({ img, falling: false });
    };

    return {
      worldWidth, startX: 140, doors, openDoor,
      faultPoint: { x: symX, y: symY - 40 },
      objects: [
        { id: 'furnace', label: 'Schmelzofen', x: A(160), w: A(140), top: A(120) },
        coffeeObj,
        { id: 'press', label: 'Gigapress', x: A(530), w: A(380), top: A(40) },
        duckObj,
        deskObj,
        { id: 'bin', label: 'Schrottcontainer', x: A(1030), w: A(90), top: A(K.FLOOR - 40) },
      ],
      update(dt) {
        if (stopped) return;
        t += dt;
        const period = fixed ? 2600 : 320;
        const ph = (t % period) / period;
        // schnell runter, langsamer hoch
        const f = ph < 0.25 ? ph / 0.25 : 1 - (ph - 0.25) / 0.75;
        ram.y = A(RAM_UP + (RAM_DOWN - RAM_UP) * f);
        const down = ph < 0.25 && f > 0.95;
        if (down && !lastDown) {
          spawnPart();
          sparks.explode(fixed ? 4 : 10);
          if (!fixed) { scene.cameras.main.shake(60, 0.002); if (Math.random() < 0.3) Sfx.play('blip'); }
        }
        lastDown = down;
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i];
          if (p.falling) continue;
          p.img.x += (fixed ? 70 : 140) * (dt / 1000);
          if (p.img.x > A(1010)) {
            p.falling = true;
            scene.tweens.add({ targets: p.img, y: A(K.FLOOR - 10), x: p.img.x + 30, angle: Phaser.Math.Between(-60, 60), duration: 260, onComplete: () => { p.img.destroy(); parts.splice(parts.indexOf(p), 1); } });
          }
        }
      },
      setStopped(s) { stopped = s; },
      effect() { /* keine */ },
      fix() {
        fixed = true;
        parts.forEach((p) => p.img.setTexture('part_good'));
        bin.setTexture('gp_bin_ok');
        lamp(2, false);
        removeSym();
        sparkle(scene, A(530), A(140), A(380));
      },
    };
  },
};
