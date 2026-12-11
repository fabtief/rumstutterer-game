import Phaser from 'phaser';
import { PixelArt } from '../art/pixel';
import { C } from '../config/game';
import { A, K, doorOpener, drawDoors, drawFar, farWidth, hallBase, operatorDesk, placeLayers, sparkle, symptom } from './common';
import type { SetDef, SetHandle } from './types';

/** Level 3 – Serverraum: Kabelsalat, ein Kabel steckt in der falschen Buchse (Service kennt die Belegung). */
const AW = 1100;
const DOORS = [20, 360, 760, 1066];
const RACKS = [60, 104, 148, 192, 236, 280, 400, 444, 488, 600, 644, 688, 900, 944, 988];
const FAULT = { x0: 532, x1: 592 };

function draw(scene: Phaser.Scene): void {
  const a = new PixelArt(scene, 'sr_main', AW, 270);
  hallBase(a, { wall: 0x2b3242, wallS: 0x232938, kick: 0x1b2029, floor: 0x9aa3b0, floorS: 0x7d8796, stripe: 0x3b82f6, columns: false, lamps: false, panelStep: 24 });
  for (let x = 30; x < AW; x += 90) a.r(x, 46, 40, 3, 0xdfefff).r(x + 4, 49, 32, 1, 0x9fd3ff);
  // Doppelboden mit Lochplatten
  for (let x = 0; x < AW; x += 24) for (let y = K.FLOOR + 2; y < 270; y += 12) { a.r(x, y, 24, 1, 0x7d8796); if ((x / 24 + y) % 3 === 0) a.dither(x + 4, y + 3, 16, 6, 0x8892a0); }
  drawDoors(a, DOORS, 0x1b2029, 0x56607a);
  DOORS.forEach((x) => a.r(x + 20, 176, 4, 6, 0x3ddc84));

  // Racks
  RACKS.forEach((x) => {
    a.r(x, 92, 40, K.FLOOR - 92, 0x15181e).r(x, 92, 40, 3, 0x2a2e35).r(x + 2, 96, 36, K.FLOOR - 98, 0x1d2129);
    for (let y = 100; y < K.FLOOR - 10; y += 8) { a.r(x + 4, y, 32, 6, 0x262b35); a.dither(x + 14, y + 1, 18, 4, 0x15181e); }
  });
  a.r(56, 98, 150, 14, 0x111316).text(62, 101, 'SERVERRAUM DC-1', 0x9fd3ff, 8);
  // Klimaschrank
  a.r(806, 104, 78, K.FLOOR - 104, 0xc7ced8).r(806, 104, 78, 4, 0xe6eaef);
  for (let y = 116; y < 196; y += 6) a.r(814, y, 62, 3, 0x9aa5b4);
  a.r(814, 200, 30, 6, 0x111316).text(816, 201, '18°C', 0x9fd3ff, 5);
  // „It’s always DNS“-Poster
  a.r(352, 98, 44, 32, 0xffc53d).r(354, 100, 40, 28, 0x111316).text(356, 104, "IT'S", 0xffc53d, 6).text(356, 112, 'ALWAYS', 0xffc53d, 5).text(358, 120, 'DNS', 0xe31937, 7);

  // Offenes Rack mit Kabelsalat
  const f = FAULT;
  a.r(f.x0, 86, f.x1 - f.x0, K.FLOOR - 86, 0x15181e).r(f.x0 + 3, 92, f.x1 - f.x0 - 6, K.FLOOR - 96, 0x0b0d12);
  for (let y = 100; y < 200; y += 16) { a.r(f.x0 + 6, y, f.x1 - f.x0 - 12, 8, 0x2a2e35); for (let x = f.x0 + 8; x < f.x1 - 8; x += 5) a.r(x, y + 2, 3, 3, 0x0b0d12); }
  const cols = [0xe31937, 0xffc53d, 0x3ddc84, 0x3b82f6, 0xb06bff, 0xffffff, 0xff7a1a];
  for (let i = 0; i < 26; i++) {
    const c = cols[i % cols.length];
    let x = f.x0 + 8 + ((i * 7) % (f.x1 - f.x0 - 16)), y = 104 + ((i * 13) % 90);
    for (let k = 0; k < 5; k++) { const nx = Phaser.Math.Clamp(x + ((i * 17 + k * 23) % 31) - 15, f.x0 + 4, f.x1 + 14), ny = Phaser.Math.Clamp(y + ((i * 11 + k * 19) % 27) - 6, 96, 212); a.line(x, y, nx, ny, c, 2); x = nx; y = ny; }
  }
  a.r(f.x1, 90, 8, K.FLOOR - 94, 0x2a2e35).r(f.x1 + 6, 92, 2, K.FLOOR - 98, 0x4a5262); // aufgeschwenkte Tür
  a.done();
}

export const serverroom: SetDef = {
  build(scene): SetHandle {
    const worldWidth = A(AW);
    drawFar(scene, 'sr_far', farWidth(worldWidth), 'dark', 'DATA CENTER');
    draw(scene);
    placeLayers(scene, 'sr_far', 'sr_main');

    let stopped = false, fixed = false, blackout = 0;
    // Blinkende LEDs
    const leds: Phaser.GameObjects.Rectangle[] = [];
    RACKS.forEach((x) => { for (let y = 102; y < 206; y += 8) if (Math.random() < 0.7) leds.push(scene.add.rectangle(A(x + 6 + Math.floor(Math.random() * 3) * 3), A(y + 2), A(1), A(1), Math.random() < 0.85 ? C.green : 0x3b82f6).setDepth(1)); });
    let blinkT = 0;
    // Alarm über dem offenen Rack
    const beacon = scene.add.rectangle(A((FAULT.x0 + FAULT.x1) / 2), A(80), A(10), A(6), C.red).setDepth(2);
    const glow = scene.add.circle(beacon.x, beacon.y, A(24), C.red, 0.25).setDepth(1);
    const scr = scene.add.rectangle(A(FAULT.x0 + 4), A(64), A(FAULT.x1 - FAULT.x0 - 8), A(10), 0x111316).setOrigin(0).setDepth(2);
    const scrText = scene.add.text(scr.x + A(4), scr.y + A(3), 'NETWORK DOWN', { fontFamily: "'Press Start 2P'", fontSize: '7px', color: '#ff4d5e' }).setResolution(3).setDepth(3);
    const alarm = scene.tweens.add({ targets: [beacon, glow, scrText], alpha: 0.15, duration: 300, yoyo: true, repeat: -1 });
    const faultLeds = Array.from({ length: 6 }, (_, i) => scene.add.rectangle(A(FAULT.x0 + 10 + i * 7), A(101), A(2), A(2), C.red).setDepth(2));

    const symX = A((FAULT.x0 + FAULT.x1) / 2), symY = A(34);
    const removeSym = symptom(scene, symX, symY, 'service');
    const deskObj = operatorDesk(scene, 640);
    const { doors, openDoor } = doorOpener(scene, DOORS);
    const dark = scene.add.rectangle(0, 0, worldWidth, A(270), 0x000000, 0).setOrigin(0).setDepth(8);

    return {
      worldWidth, startX: 120, doors, openDoor,
      faultPoint: { x: symX, y: symY - 40 },
      objects: [
        { id: 'racks', label: 'Server-Rack', x: A(170), w: A(240), top: A(92) },
        { id: 'dns', label: 'Poster', x: A(374), w: A(44), top: A(98) },
        { id: 'rack', label: 'Netzwerk-Rack', x: A((FAULT.x0 + FAULT.x1) / 2), w: A(90), top: A(86) },
        deskObj,
        { id: 'aircon', label: 'Klimaschrank', x: A(845), w: A(80), top: A(104) },
        { id: 'racks2', label: 'Server-Rack', x: A(964), w: A(120), top: A(92) },
      ],
      update(dt) {
        if (blackout > 0) { blackout -= dt; dark.setAlpha(blackout > 0 ? 0.75 : 0); }
        if (stopped) return;
        blinkT += dt;
        if (blinkT > 120) { blinkT = 0; for (let i = 0; i < 8; i++) { const l = leds[Math.floor(Math.random() * leds.length)]; l.setVisible(!l.visible); } }
        if (!fixed) faultLeds.forEach((l) => l.setVisible(Math.random() < 0.5));
      },
      setStopped(s) { stopped = s; if (s) alarm.pause(); else alarm.resume(); },
      effect(name) { if (name === 'blackout') blackout = 2200; },
      fix() {
        fixed = true;
        alarm.stop();
        beacon.setFillStyle(C.green).setAlpha(1); glow.setFillStyle(C.green, 0.2).setAlpha(1);
        scrText.setText('ONLINE').setColor('#3ddc84').setAlpha(1);
        faultLeds.forEach((l) => l.setFillStyle(C.green).setVisible(true));
        removeSym();
        sparkle(scene, symX, A(150), A(100));
      },
    };
  },
};
