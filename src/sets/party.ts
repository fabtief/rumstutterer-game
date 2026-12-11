import Phaser from 'phaser';
import { PixelArt } from '../art/pixel';
import { PX } from '../config/game';
import { Sfx } from '../core/Sfx';
import { A, K, coffeeMachine, doorOpener, drawDoors, drawFar, farWidth, hallBase, operatorDesk, placeLayers, sparkle, symptom } from './common';
import type { SetDef, SetHandle } from './types';

/** Level 5 – Finale: Party in der Halle. Es ist spät: erst einen Kaffee holen, dann Super-Bugfixer werden. */
const AW = 1300;
const DOORS = [30, 420, 1150];
const DANCE = { x0: 560, x1: 860 };
const COLORS: number[] = [0xff5d8f, 0xffc53d, 0x3ddc84, 0x3b82f6, 0xb06bff];

function draw(scene: Phaser.Scene): void {
  const a = new PixelArt(scene, 'pt_main', AW, 270);
  hallBase(a, { wall: 0x2a2340, wallS: 0x332b4d, kick: 0x1d1830, floor: 0x2b2538, floorS: 0x352e45, stripe: 0x6b4fa8, lamps: false });
  drawDoors(a, DOORS, 0x1d1830, 0x4a4366);
  // Wimpelkette über die ganze Halle
  for (let x = 0; x < AW; x += 12) {
    const y = 96 + Math.round(Math.sin(x / 40) * 3);
    a.r(x, y, 12, 1, 0xdfe6ef);
    a.ctx.fillStyle = '#' + COLORS[(x / 12) % COLORS.length].toString(16).padStart(6, '0');
    a.ctx.beginPath(); a.ctx.moveTo(x + 2, y + 1); a.ctx.lineTo(x + 10, y + 1); a.ctx.lineTo(x + 6, y + 9); a.ctx.closePath(); a.ctx.fill();
  }
  // Banner
  a.r(100, 112, 290, 22, 0x111316).r(102, 114, 286, 18, 0xe31937);
  a.text(112, 119, 'HAPPY BIRTHDAY!', 0xffffff, 8).text(268, 119, '* * *', 0xffc53d, 8);
  // Uhr: schon spät
  a.circle(470, 120, 12, 0x111316); a.circle(470, 120, 10, 0xf2f4f7);
  a.line(470, 120, 470, 112, 0x111316, 2).line(470, 120, 478, 118, 0xe31937, 1);
  a.r(452, 134, 36, 9, 0x111316).text(454, 135, '23:47', 0xffc53d, 6);
  // DJ-Pult mit Boxen
  a.r(600, 150, 120, 64, 0x15121f).r(600, 150, 120, 4, 0x4a4366);
  a.r(610, 160, 20, 20, 0x2a2340).circle(620, 170, 7, 0x0b0f17); a.r(690, 160, 20, 20, 0x2a2340).circle(700, 170, 7, 0x0b0f17);
  a.r(636, 162, 48, 10, 0x0b0f17).text(640, 164, 'DJ', 0xb06bff, 6);
  [580, 724].forEach((x) => { a.r(x, 120, 18, 94, 0x111316); a.circle(x + 9, 140, 6, 0x2a2e35); a.circle(x + 9, 170, 8, 0x2a2e35); a.circle(x + 9, 170, 3, 0x0b0f17); });
  a.done();

  // Tisch mit Geburtstagstorte
  const t = new PixelArt(scene, 'pt_cake', 110, 52);
  t.r(0, 30, 110, 4, 0xf2f4f7).r(0, 34, 110, 6, 0xe31937).r(6, 40, 4, 12, 0x5b6474).r(100, 40, 4, 12, 0x5b6474);
  t.r(30, 14, 50, 16, 0xffe9c7).r(30, 14, 50, 3, 0xff9ec0).r(38, 4, 34, 10, 0xffe9c7).r(38, 4, 34, 2, 0xff9ec0);
  for (let x = 32; x < 80; x += 6) t.r(x, 20, 3, 3, COLORS[(x / 6) % COLORS.length]);
  for (let x = 42; x < 70; x += 6) t.r(x, 0, 2, 4, 0xffffff);
  t.r(8, 24, 10, 6, 0xffffff).r(9, 25, 8, 3, 0xffd08a).r(88, 22, 14, 8, 0xdfe6ef); // Teller, Sektglas
  t.done();

  // Bar mit Fassbier
  const b = new PixelArt(scene, 'pt_bar', 120, 60);
  b.r(0, 26, 120, 34, 0x6b4426).r(0, 26, 120, 4, 0x8a5a34);
  for (let x = 6; x < 120; x += 20) b.r(x, 34, 12, 22, 0x553620);
  b.r(20, 0, 44, 26, 0x8a5a34).r(20, 6, 44, 3, 0x4a5262).r(20, 18, 44, 3, 0x4a5262).circle(42, 13, 4, 0x553620);
  b.r(64, 10, 10, 4, 0xc7d3e3).r(70, 14, 3, 6, 0xc7d3e3);
  [[80, 16], [94, 16], [106, 16]].forEach(([x, y]) => b.r(x, y, 9, 10, 0xffc53d).r(x, y, 9, 3, 0xffffff).r(x + 9, y + 3, 2, 5, 0xdfe6ef));
  b.text(6, 46, 'FASSBIER', 0xffe08a, 6);
  b.done();

  // Discokugel
  const d = new PixelArt(scene, 'pt_ball', 20, 20);
  d.circle(10, 10, 9, 0x9aa5b4);
  for (let y = 2; y < 19; y += 3) for (let x = 2; x < 19; x += 3) if ((x - 10) ** 2 + (y - 10) ** 2 < 70) d.r(x, y, 2, 2, (x + y) % 2 ? 0xffffff : 0xc7d3e3);
  d.done();
}

export const party: SetDef = {
  build(scene): SetHandle {
    const worldWidth = A(AW);
    drawFar(scene, 'pt_far', farWidth(worldWidth), 'party', 'PARTY');
    draw(scene);
    placeLayers(scene, 'pt_far', 'pt_main');

    let stopped = false, t = 0, beatT = 0, beat = 0;
    // Tanzfläche (bunte Kacheln)
    const tiles: Phaser.GameObjects.Rectangle[] = [];
    for (let x = DANCE.x0; x < DANCE.x1; x += 20) for (let y = K.FLOOR + 2; y < K.FRONT - 2; y += 10) tiles.push(scene.add.rectangle(A(x), A(y), A(19), A(9), COLORS[0], 0.5).setOrigin(0).setDepth(-15));
    // Discokugel + Lichtpunkte
    scene.add.rectangle(A(710), A(0), A(1), A(30), 0x9aa5b4).setOrigin(0.5, 0).setDepth(2);
    const ball = scene.add.image(A(710), A(38), 'pt_ball').setScale(PX).setDepth(2);
    const spots = scene.add.particles(0, 0, 'px', {
      x: { min: A(300), max: A(1100) }, y: { min: A(96), max: A(210) }, scale: { min: 2, max: 4 },
      alpha: { start: 0.9, end: 0 }, lifespan: 500, frequency: 18, tint: COLORS,
    }).setDepth(-10);
    // Lichtkegel
    const cones = [420, 1000].map((x, i) => {
      const g = scene.add.graphics({ x: A(x), y: A(30) }).setDepth(-12);
      g.fillStyle(COLORS[i + 1], 0.14).fillTriangle(0, 0, -A(60), A(190), A(60), A(190));
      return g;
    });
    // Tänzer
    const dancers = [600, 660, 740, 810].map((x, i) => scene.add.sprite(A(x), A(K.FLOOR + 14), `dancer${i % 3}_a`).setOrigin(0.5, 1).setScale(1.1).setDepth(4).play(`dance${i % 3}`));
    // Tisch, Bar, Kerzen
    scene.add.image(A(150), A(K.FRONT), 'pt_cake').setOrigin(0, 1).setScale(PX).setDepth(5);
    const flames = [43, 49, 55, 61, 67].map((dx) => scene.add.rectangle(A(150 + dx), A(K.FRONT - 54), A(2), A(3), 0xffc53d).setDepth(6));
    scene.add.image(A(900), A(K.FRONT), 'pt_bar').setOrigin(0, 1).setScale(PX).setDepth(5);
    // Ballons
    const balloons = [80, 330, 520, 880, 1060, 1230].map((x, i) => {
      scene.add.rectangle(A(x), A(150), A(1), A(40), 0xdfe6ef).setOrigin(0.5, 0).setDepth(-5);
      const bl = scene.add.ellipse(A(x), A(146), A(14), A(18), COLORS[i % COLORS.length]).setDepth(-5);
      scene.tweens.add({ targets: bl, y: '-=8', duration: 900 + i * 120, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      return bl;
    });
    void balloons;

    const deskObj = operatorDesk(scene, 1040);
    const coffeeObj = coffeeMachine(scene, 1240, false);
    const symX = A(1253), symY = A(K.FRONT - 72);
    const removeSym = symptom(scene, symX, symY, 'coffee');
    const { doors, openDoor } = doorOpener(scene, DOORS);

    return {
      worldWidth, startX: 120, doors, openDoor,
      faultPoint: { x: symX, y: symY - 40 },
      objects: [
        { id: 'cake', label: 'Geburtstagstorte', x: A(205), w: A(110), top: A(K.FRONT - 52) },
        { id: 'clock', label: 'Uhr', x: A(470), w: A(30), top: A(108) },
        { id: 'dj', label: 'DJ-Pult', x: A(660), w: A(80), top: A(150) },
        { id: 'dance', label: 'Tanzfläche', x: A(770), w: A(120), top: A(K.FLOOR - 70) },
        { id: 'beer', label: 'Fassbier', x: A(960), w: A(120), top: A(K.FRONT - 60) },
        deskObj,
        { ...coffeeObj, label: 'Kaffeeautomat' },
      ],
      update(dt) {
        flames.forEach((f) => f.setScale(1, 0.8 + Math.random() * 0.5));
        if (stopped) return;
        t += dt;
        ball.setAngle(Math.sin(t / 400) * 8);
        cones.forEach((c, i) => c.setAngle(Math.sin(t / 900 + i * 2) * 30));
        beatT += dt;
        if (beatT > 250) {
          beatT = 0; beat++;
          Sfx.play(beat % 2 ? 'hat' : 'kick');
          tiles.forEach((tl, i) => tl.setFillStyle(COLORS[(i + beat) % COLORS.length], 0.45));
        }
      },
      setStopped(s) {
        stopped = s;
        dancers.forEach((d) => (s ? d.anims.pause() : d.anims.resume()));
        if (s) spots.pause(); else spots.resume();
        tiles.forEach((tl) => tl.setFillStyle(s ? 0xffffff : tl.fillColor, s ? 0.15 : 0.45));
      },
      effect() { /* keine */ },
      fix() { removeSym(); sparkle(scene, symX, A(180), A(80)); },
    };
  },
};
