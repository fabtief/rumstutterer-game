import Phaser from 'phaser';
import { PixelArt } from '../art/pixel';
import { C, PX } from '../config/game';
import { coffeeMachine, duck, operatorDesk, symptom } from './common';
import type { SetDef, SetHandle } from './types';

/**
 * Level 1 – Lackiererei als durchgehende Linienfertigung:
 * Einlauf → Vorbehandlung → Lackierkabine (gestört) → Trockner → Finish → Auslauf.
 * Alle Maße hier im Grafik-Raster (a = Weltkoordinate / PX).
 */
const AW = 1300; // Breite in Grafik-Pixeln → Welt 2600
const WALL_TOP = 90;
const FLOOR = 214; // Hinterkante Boden / Fuß der Anlagen
const RAIL = 206; // Oberkante Förderband

const BOOTH = { x0: 330, x1: 660, top: 104 };
const DOORS_A = [52, 292, 672, 912, 1255];

const STEEL = 0x6a7383, STEEL_L = 0x9aa5b4, STEEL_D = 0x3a404c, WALL = 0xd9dee5, WALL_S = 0xc3c9d2;

function drawFar(scene: Phaser.Scene, w: number): void {
  const a = new PixelArt(scene, 'ps_far', w, 100);
  a.r(0, 0, w, 100, 0x1b2230);
  // Oberlichter
  for (let x = 8; x < w; x += 64) {
    a.r(x, 10, 48, 26, 0x2b3a52);
    a.dither(x, 10, 48, 26, 0x3f5878);
    a.r(x, 10, 48, 2, 0x56647a);
    a.r(x + 23, 10, 2, 26, 0x56647a);
  }
  // Fachwerk-Dachträger
  a.r(0, 40, w, 3, 0x56647a);
  a.r(0, 58, w, 3, 0x56647a);
  for (let x = 0; x < w; x += 32) { a.line(x, 43, x + 16, 58, 0x46536a, 2); a.line(x + 16, 58, x + 32, 43, 0x46536a, 2); }
  // Kranschiene + Stützen
  a.r(0, 70, w, 4, 0x3a4458);
  for (let x = 20; x < w; x += 120) a.r(x, 0, 8, 100, 0x2a3346);
  // ferne Hallenwand
  a.r(0, 76, w, 24, 0x2a3346);
  for (let x = 0; x < w; x += 18) a.r(x, 80, 10, 4, 0x3a4a64);
  a.text(Math.round(w / 2 - 70), 84, 'CYBERFAB', 0x46577a, 16);
  a.done();
}

function drawMain(scene: Phaser.Scene): void {
  const a = new PixelArt(scene, 'ps_main', AW, 270);

  // Kabeltrasse, Rohre, Hängelampen (oberer Bereich bleibt sonst transparent → Parallax dahinter)
  a.r(0, 70, AW, 2, 0x56647a);
  for (let x = 10; x < AW; x += 60) a.r(x, 56, 1, 14, 0x56647a);
  a.r(0, 76, AW, 4, 0x8e9db3).r(0, 76, AW, 1, 0xc7d3e3);
  a.r(0, 82, AW, 3, 0xb23a3a);
  for (let x = 40; x < AW; x += 130) {
    a.r(x + 7, 30, 1, 14, 0x56647a);
    a.r(x, 44, 16, 4, 0x2a2e35).r(x + 2, 48, 12, 1, 0xfff6c8);
  }

  // Hallenwand
  a.r(0, WALL_TOP - 2, AW, 4, 0x5b6474);
  a.r(0, WALL_TOP + 2, AW, FLOOR - WALL_TOP - 2, WALL);
  for (let x = 0; x < AW; x += 40) a.r(x, WALL_TOP + 2, 1, FLOOR - WALL_TOP - 14, WALL_S);
  a.r(0, FLOOR - 12, AW, 12, 0xa9b1bc);
  for (let x = 0; x < AW; x += 8) a.r(x, FLOOR - 12, 4, 2, 0x8a929e);
  // Säulen
  for (let x = 160; x < AW; x += 240) { a.r(x, WALL_TOP + 2, 8, FLOOR - WALL_TOP - 2, 0xb7bfca); a.r(x, WALL_TOP + 2, 2, FLOOR - WALL_TOP - 2, 0xe6eaef); }

  // Boden (Epoxid)
  a.r(0, FLOOR, AW, 270 - FLOOR, 0x4a505c);
  a.r(0, FLOOR, AW, 1, 0x6b7280);
  a.r(0, 226, AW, 1, 0x535a67).r(0, 246, AW, 1, 0x535a67).r(0, 258, AW, 1, 0x535a67);
  for (let x = 0; x < AW; x += 48) a.r(x, FLOOR + 1, 1, 270 - FLOOR, 0x444a55);
  a.r(0, 228, AW, 2, 0xe0b23a);
  a.r(0, 262, AW, 2, 0xe0b23a);
  for (let x = 0; x < AW; x += 6) a.dither(x, 248, 3, 8, 0x515866, x % 2);

  // Türen in der Hallenwand
  DOORS_A.forEach((x) => {
    a.r(x - 2, 146, 30, FLOOR - 146, STEEL_D);
    a.r(x, 148, 26, FLOOR - 148, 0x8e97a5);
    a.r(x + 12, 148, 2, FLOOR - 148, 0x6a7383);
    a.r(x + 4, 156, 6, 12, 0xbfe0f5).r(x + 16, 156, 6, 12, 0xbfe0f5);
    a.r(x + 4, 136, 18, 7, 0x1f9d55).text(x + 6, 137, '>>', 0xffffff, 6);
  });

  // Einlauf / Auslauf
  a.r(28, 156, 20, RAIL - 156, 0x15181e).r(26, 152, 24, 4, STEEL_D);
  a.r(1268, 156, 22, RAIL - 156, 0x15181e).r(1266, 152, 26, 4, STEEL_D);

  // Vorbehandlung: Haube + Stützen + Becken (Rückseite)
  a.r(104, 112, 6, FLOOR - 112, STEEL).r(274, 112, 6, FLOOR - 112, STEEL);
  a.r(98, 98, 188, 18, STEEL_L).r(98, 98, 188, 2, 0xd0d8e2);
  for (let x = 108; x < 280; x += 12) a.r(x, 104, 8, 2, STEEL);
  a.text(140, 106, 'VORBEHANDLUNG', 0x1b2230, 8);
  a.r(118, 120, 4, 50, 0x3b82f6).r(262, 120, 4, 50, 0x3b82f6);

  // Lackierkabine (Innenraum)
  const b = BOOTH;
  a.r(b.x0, b.top, b.x1 - b.x0, RAIL - b.top + 2, STEEL_D);
  a.r(b.x0 + 6, b.top + 12, b.x1 - b.x0 - 12, RAIL - b.top - 12, 0xe7ebf0);
  a.r(b.x0 + 6, b.top + 12, b.x1 - b.x0 - 12, 8, 0xf9fbfd);
  for (let x = b.x0 + 12; x < b.x1 - 12; x += 22) a.r(x, b.top + 14, 14, 3, 0xffffff);
  a.dither(b.x0 + 6, b.top + 20, b.x1 - b.x0 - 12, 30, 0xf2f4f7);
  a.r(b.x0 + 6, 194, b.x1 - b.x0 - 12, 12, 0x2c313a);
  for (let x = b.x0 + 6; x < b.x1 - 6; x += 4) a.r(x, 196, 2, 8, 0x3c424d);
  // Dachaggregat
  a.r(b.x0 + 20, 84, 110, 20, STEEL_L).r(b.x0 + 200, 84, 100, 20, STEEL_L);
  for (let i = 0; i < 3; i++) { a.circle(b.x0 + 45 + i * 30, 94, 7, STEEL); a.circle(b.x0 + 45 + i * 30, 94, 2, STEEL_D); }
  a.r(b.x0 + 140, 90, 60, 6, 0x8e9db3);

  // Trockner (Rückseite, wird vorne verdeckt)
  a.r(710, 104, 190, RAIL - 104 + 2, 0x2f2a28);
  a.r(716, 92, 40, 12, 0x6a5f58).r(850, 92, 40, 12, 0x6a5f58);

  // Finish-Tunnel (Rückseite)
  a.r(950, 112, 290, RAIL - 112 + 2, 0xeef2f6);
  for (let x = 958; x < 1236; x += 24) a.r(x, 118, 16, 2, 0xffffff);
  a.dither(950, 140, 290, 40, 0xe2e8ef);

  // Förderband über die ganze Linie
  a.r(30, RAIL, 1262, 6, 0x2c313a).r(30, RAIL, 1262, 1, 0x5b6474);
  for (let x = 34; x < 1290; x += 10) a.r(x, RAIL + 2, 4, 2, 0x8e9db3);
  for (let x = 40; x < 1290; x += 40) a.r(x, RAIL + 6, 3, FLOOR - RAIL - 6, 0x3a404c);

  // Whiteboard
  a.r(286, 110, 40, 28, 0x8c949e).r(288, 112, 36, 24, 0xffffff);
  a.r(292, 116, 22, 1, 0x3b82f6).r(292, 120, 16, 1, 0x3b82f6);
  a.text(292, 124, 'TODO', 0xe31937, 6);
  a.circle(316, 128, 3, 0xe31937); a.circle(316, 128, 2, 0xffffff);

  a.done();
}

/** Vorderteile der Stationen (über den Karossen). */
function drawFronts(scene: Phaser.Scene): void {
  // Becken der Vorbehandlung
  const t = new PixelArt(scene, 'ps_tank', 180, 30);
  t.r(0, 0, 180, 30, 0x5b6c80).r(0, 0, 180, 3, 0x2e9fb0).r(0, 3, 180, 2, 0x8fd8e4);
  for (let x = 6; x < 180; x += 30) t.r(x, 8, 20, 16, 0x4d5c70);
  t.r(0, 27, 180, 3, 0x3a4658);
  t.done();

  // Glasfront der Lackierkabine
  const w = BOOTH.x1 - BOOTH.x0;
  const g = new PixelArt(scene, 'ps_booth_front', w, RAIL - BOOTH.top + 2);
  g.r(0, 12, w, RAIL - BOOTH.top - 18, 0x9fd3ff, 0.16);
  g.ctx.globalAlpha = 0.12;
  for (let x = 10; x < w; x += 55) g.line(x + 6, 80, x + 30, 30, 0xffffff, 2);
  g.ctx.globalAlpha = 1;
  g.r(0, 0, w, 12, STEEL_D).r(0, 11, w, 1, 0x1b1f26);
  g.text(8, 2, 'LACKIERKABINE 2', 0xffffff, 8);
  for (let x = 0; x <= w; x += 55) g.r(Math.min(x, w - 6), 12, 6, RAIL - BOOTH.top - 10, 0x2c313a).r(Math.min(x, w - 6) + 1, 12, 1, RAIL - BOOTH.top - 10, 0x56607a);
  g.r(0, RAIL - BOOTH.top - 8, w, 10, STEEL_D);
  // Bedienpanel rechts
  g.r(w - 24, 34, 18, 34, 0x1b1f26).r(w - 22, 36, 14, 12, 0xdfe6ef).r(w - 21, 52, 4, 3, 0x3ddc84).r(w - 15, 52, 4, 3, C.red).r(w - 21, 58, 10, 6, 0x2a2e35);
  g.done();

  // Trockner-Front
  const o = new PixelArt(scene, 'ps_oven', 190, RAIL - 104 + 2);
  o.r(0, 0, 190, RAIL - 104 + 2, 0x4a413c).r(0, 0, 190, 12, 0x2b2522);
  o.text(8, 2, 'TROCKNER 180°C', 0xffb37a, 8);
  for (let x = 4; x < 190; x += 30) o.r(x, 14, 26, 86, 0x564b45).r(x, 14, 26, 1, 0x6b5e57);
  o.r(10, 46, 170, 10, 0x7a2e10).dither(10, 46, 170, 10, 0xff7a1a).r(10, 50, 170, 2, 0xffb37a);
  o.r(0, 98, 190, 4, 0x2b2522);
  o.done();

  // Finish-Bögen
  const f = new PixelArt(scene, 'ps_finish', 290, RAIL - 112 + 2);
  f.r(0, 0, 290, 10, 0x2c313a).text(8, 1, 'FINISH · QUALITÄT', 0xffffff, 8);
  for (let x = 0; x <= 290; x += 48) { const xx = Math.min(x, 284); f.r(xx, 10, 6, RAIL - 112 - 8, 0x3a404c).r(xx + 1, 14, 4, 60, 0xffffff); }
  f.r(0, RAIL - 112 - 2, 290, 4, 0x2c313a);
  f.done();

}

export const paintshop: SetDef = {
  build(scene): SetHandle {
    const worldWidth = AW * PX;
    const farW = Math.ceil(((worldWidth - 960) * 0.35 + 960) / PX);
    drawFar(scene, farW);
    drawMain(scene);
    drawFronts(scene);

    scene.add.image(0, 0, 'ps_far').setOrigin(0).setScale(PX).setScrollFactor(0.35).setDepth(-30);
    scene.add.image(0, 0, 'ps_main').setOrigin(0).setScale(PX).setDepth(-20);
    if (scene.textures.exists('logo')) {
      const l = scene.add.image(960, 128, 'logo').setDepth(-19);
      l.setScale(44 / Math.max(l.width, l.height));
    }

    const A = (v: number): number => v * PX;
    let stopped = false;
    let fixed = false;
    let beigeUntil = 0;

    // ---------------- Karossen auf dem Band
    const boothMid = A((BOOTH.x0 + BOOTH.x1) / 2);
    const cars: Phaser.GameObjects.Image[] = [];
    for (let x = A(60); x < A(1280); x += 300) cars.push(scene.add.image(x, A(RAIL + 2), 'car_grey').setOrigin(0.5, 1).setScale(PX).setDepth(1));

    // ---------------- Roboter in der Kabine
    const robotX = [380, 495, 610].map(A);
    const robots = robotX.map((x) => scene.add.image(x, A(RAIL - 4), 'robot_0').setOrigin(0.5, 1).setScale(PX).setDepth(2));
    const wild = robots[1];
    let frame = 0, wildT = 0, normT = 0;

    // ---------------- Vorderteile
    scene.add.image(A(102), A(FLOOR - 30), 'ps_tank').setOrigin(0).setScale(PX).setDepth(3);
    scene.add.image(A(BOOTH.x0), A(BOOTH.top), 'ps_booth_front').setOrigin(0).setScale(PX).setDepth(3);
    scene.add.image(A(710), A(104), 'ps_oven').setOrigin(0).setScale(PX).setDepth(3);
    scene.add.image(A(950), A(112), 'ps_finish').setOrigin(0).setScale(PX).setDepth(3);
    const deskObj = operatorDesk(scene, 806);
    const coffeeObj = coffeeMachine(scene, 1204);
    const duckObj = duck(scene, 1160);

    // ---------------- Andon-Ampel der Kabine
    scene.add.rectangle(A(BOOTH.x1 + 4), A(BOOTH.top - 34), A(2), A(34), 0x2a2e35).setOrigin(0.5, 0).setDepth(3);
    const lamps = [C.red, C.yellow, C.green].map((c, i) =>
      scene.add.rectangle(A(BOOTH.x1 + 4), A(BOOTH.top - 34 + i * 8), A(6), A(7), c).setOrigin(0.5, 0).setDepth(3).setAlpha(0.2));
    let lampTween: Phaser.Tweens.Tween | undefined;
    const andon = (i: number, blink: boolean): void => {
      lampTween?.stop();
      lamps.forEach((l) => l.setAlpha(0.2));
      lamps[i].setAlpha(1);
      if (blink) lampTween = scene.tweens.add({ targets: lamps[i], alpha: 0.25, duration: 360, yoyo: true, repeat: -1 });
    };
    andon(0, true);

    // ---------------- Manometer am Bedienpanel (Zeiger spinnt)
    const gx = A(BOOTH.x1 - 15), gy = A(BOOTH.top + 42);
    const needle = scene.add.graphics().setDepth(4);
    let needleA = 0;
    const drawNeedle = (): void => {
      needle.clear().lineStyle(2, 0xe31937, 1).lineBetween(gx, gy + 6, gx + Math.cos(needleA) * 9, gy + 6 - Math.sin(needleA) * 9);
    };

    // ---------------- Farbnebel, Spritznebel, Blasen, Hitze
    const mist = scene.add.particles(0, 0, 'smoke', {
      x: { min: A(BOOTH.x0), max: A(BOOTH.x1) }, y: { min: A(BOOTH.top + 4), max: A(BOOTH.top + 20) },
      speedY: { min: -26, max: -8 }, speedX: { min: -14, max: 14 },
      scale: { start: 1.4, end: 4.5 }, alpha: { start: 0.55, end: 0 },
      tint: [0xc4141c, 0xd96a6a, 0xb9b9b9], lifespan: { min: 1800, max: 3000 }, frequency: 55,
    }).setDepth(4);
    const leak = scene.add.particles(A(BOOTH.x0 - 2), A(170), 'smoke', {
      y: { min: -60, max: 50 }, speedX: { min: -50, max: -12 }, speedY: { min: -10, max: 14 },
      scale: { start: 1.2, end: 4 }, alpha: { start: 0.6, end: 0 }, tint: [0xc4141c, 0xd96a6a], lifespan: 2200, frequency: 90,
    }).setDepth(4);
    const leak2 = scene.add.particles(A(BOOTH.x1 + 2), A(170), 'smoke', {
      y: { min: -60, max: 50 }, speedX: { min: 12, max: 50 }, speedY: { min: -10, max: 14 },
      scale: { start: 1.2, end: 4 }, alpha: { start: 0.6, end: 0 }, tint: [0xc4141c, 0xd96a6a], lifespan: 2200, frequency: 110,
    }).setDepth(4);
    const haze = scene.add.rectangle(A(BOOTH.x0 + 6), A(BOOTH.top + 12), A(BOOTH.x1 - BOOTH.x0 - 12), A(RAIL - BOOTH.top - 12), 0xc4141c, 0.25).setOrigin(0).setDepth(2.5);
    scene.tweens.add({ targets: haze, alpha: 0.45, duration: 800, yoyo: true, repeat: -1 });
    const spray = robots.map((r) => scene.add.particles(r.x + 34, r.y - 70, 'px', {
      speedX: { min: 30, max: 90 }, speedY: { min: -20, max: 30 }, scale: { min: 2, max: 3 },
      alpha: { start: 0.9, end: 0 }, tint: 0xd94a4a, lifespan: 380, frequency: 40,
    }).setDepth(2));
    scene.add.particles(0, 0, 'px', {
      x: { min: A(112), max: A(272) }, y: A(FLOOR - 29), speedY: { min: -20, max: -8 },
      scale: 2, alpha: { start: 0.8, end: 0 }, tint: 0xcff6ff, lifespan: 700, frequency: 120,
    }).setDepth(3.5);
    scene.add.particles(0, 0, 'px', {
      x: { min: A(716), max: A(894) }, y: A(104), speedY: { min: -16, max: -6 },
      scale: 2, alpha: { start: 0.35, end: 0 }, tint: 0xffb37a, lifespan: 1600, frequency: 160,
    }).setDepth(3.5);

    // ---------------- Symptom-Blase über der Kabine (zeigt das passende Werkzeug)
    const symX = A(BOOTH.x0 + 165), symY = A(BOOTH.top - 22);
    const removeSym = symptom(scene, symX, symY, 'trace');

    // ---------------- Türen
    const doors = DOORS_A.map((x) => A(x + 13));
    const openDoor = (x: number): void => {
      const ax = DOORS_A[doors.indexOf(x)];
      if (ax === undefined) return;
      const r = scene.add.rectangle(A(ax), A(148), A(26), A(FLOOR - 148), 0x0b0f17).setOrigin(0).setDepth(-19).setAlpha(0);
      scene.tweens.add({ targets: r, alpha: 1, duration: 200, yoyo: true, hold: 700, onComplete: () => r.destroy() });
    };

    return {
      worldWidth,
      startX: 140,
      doors,
      faultPoint: { x: symX, y: symY - 40 },
      objects: [
        { id: 'tank', label: 'Vorbehandlung', x: A(190), w: A(180), top: A(98) },
        { id: 'whiteboard', label: 'Whiteboard', x: A(306), w: A(40), top: A(110) },
        { id: 'booth', label: 'Lackierkabine', x: A(495), w: A(330), top: A(BOOTH.top) },
        { id: 'oven', label: 'Trockner', x: A(790), w: A(150), top: A(104) },
        deskObj,
        { id: 'finish', label: 'Qualitätskontrolle', x: A(1095), w: A(240), top: A(112) },
        duckObj,
        coffeeObj,
      ],

      update(dt) {
        const now = scene.time.now;
        // Band
        if (!stopped) {
          cars.forEach((c) => {
            c.x += 26 * (dt / 1000);
            if (c.x > A(1290)) c.x -= cars.length * 300;
          });
        }
        cars.forEach((c) => {
          const tex = c.x < boothMid ? 'car_grey' : now < beigeUntil ? 'car_beige' : 'car_red';
          if (c.texture.key !== tex) c.setTexture(tex);
          c.setVisible(c.x > A(36) && c.x < A(1284));
        });
        if (stopped) return;
        // Roboter
        normT += dt;
        if (normT > 240) {
          normT = 0;
          frame = (frame + 1) % 4;
          const f = [0, 1, 2, 1][frame];
          robots.forEach((r) => { if (r !== wild || fixed) r.setTexture(`robot_${f}`); });
        }
        if (!fixed) {
          wildT += dt;
          if (wildT > 90) { wildT = 0; wild.setTexture(`robot_${Phaser.Math.Between(0, 4)}`); wild.x = robotX[1] + Phaser.Math.Between(-2, 2); }
          needleA = Phaser.Math.FloatBetween(0, Math.PI);
        } else needleA = Math.PI * 0.62 + Math.sin(now / 900) * 0.04;
        drawNeedle();
      },

      setStopped(stop) {
        stopped = stop;
        [mist, leak, leak2, ...spray].forEach((e) => (stop ? e.pause() : e.resume()));
      },

      openDoor,

      effect(name) {
        if (name === 'beige') beigeUntil = scene.time.now + 7000;
      },

      fix() {
        fixed = true;
        mist.stop(); leak.stop(); leak2.stop();
        scene.tweens.killTweensOf(haze);
        scene.tweens.add({ targets: haze, alpha: 0, duration: 1200, onComplete: () => haze.destroy() });
        removeSym();
        wild.x = robotX[1];
        andon(2, false);
        const sparkle = scene.add.particles(boothMid, A(150), 'px', {
          x: { min: -300, max: 300 }, y: { min: -60, max: 60 }, scale: { start: 3, end: 0 },
          alpha: { start: 1, end: 0 }, lifespan: 700, quantity: 3, frequency: 25, tint: [0xffffff, 0xffc53d],
        }).setDepth(6);
        scene.time.delayedCall(1100, () => sparkle.stop());
      },
    };
  },
};
