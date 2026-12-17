import Phaser from 'phaser';
import { PixelArt } from './pixel';

// ------------------------------------------------------------------ Figuren (44×88, doppelte Auflösung)
export type Arms = 'down' | 'laptop' | 'up1' | 'up2' | 'cup';

export interface Look {
  skin: number; skinS: number;
  hair: number; hairS: number; hairH: number;
  hairStyle: 'side' | 'short' | 'bun' | 'curly';
  brows: number; iris: number;
  outfit: 'suit' | 'overall' | 'casual' | 'cleanroom' | 'blaumann' | 'eighties' | 'hawaii';
  shoe?: number; shorts?: boolean; shortSleeves?: boolean;
  top: number; topS: number; bottom: number; bottomS: number;
  accent: number; glasses?: boolean; cape?: boolean;
}

/** Der Held nach Foto: hellbraune Haare mit Seitenscheitel, kräftige Brauen, blau-graue Augen, Lächeln, dunkelblauer Anzug, weißes Hemd, Krawatte. */
export const HERO: Look = {
  skin: 0xf2c6a4, skinS: 0xd9a483, hair: 0x8b6a47, hairS: 0x6a4e33, hairH: 0xb08b62, hairStyle: 'side',
  brows: 0x4a3525, iris: 0x6a8796, outfit: 'suit', top: 0x1e2840, topS: 0x141b2d, bottom: 0x1b2438, bottomS: 0x121929, accent: 0x18203a,
};
const SUPER: Look = { ...HERO, cape: true };

/** Outfits für die Garderobe. Gesicht und Frisur bleiben immer wie auf dem Foto. */
export type OutfitId = 'suit' | 'cleanroom' | 'blaumann' | 'eighties' | 'hawaii';
export const OUTFITS: { id: OutfitId; name: string; look: Partial<Look> }[] = [
  { id: 'suit', name: 'Anzug', look: {} },
  { id: 'cleanroom', name: 'Reinraum', look: { outfit: 'cleanroom', top: 0xf4f6f8, topS: 0xc9d0da, bottom: 0xeef1f5, bottomS: 0xc0c8d2, accent: 0x9fd3ff, shoe: 0xdfe4ea } },
  { id: 'blaumann', name: 'Blaumann', look: { outfit: 'blaumann', top: 0x2b4f9a, topS: 0x1e3a75, bottom: 0x2b4f9a, bottomS: 0x1e3a75, accent: 0xffc53d, shoe: 0x4a3322 } },
  { id: 'eighties', name: '80er', look: { outfit: 'eighties', top: 0xff4fa3, topS: 0x7b3fe4, bottom: 0x8fb4e3, bottomS: 0x6a90c4, accent: 0x2ee6d6, shoe: 0xf4f6f8 } },
  { id: 'hawaii', name: 'Hawaii', look: { outfit: 'hawaii', top: 0xff8a3d, topS: 0xd8662a, bottom: 0xc8a96a, bottomS: 0xa88a4e, accent: 0xffe08a, shoe: 0x8a5a34, shorts: true, shortSleeves: true } },
];
const RED: Look = {
  skin: 0xe8b590, skinS: 0xc98f6a, hair: 0x2b2420, hairS: 0x1a1512, hairH: 0x473a32, hairStyle: 'short',
  brows: 0x231c18, iris: 0x4a3a2a, outfit: 'overall', top: 0xd63031, topS: 0x9f2222, bottom: 0xc42a2b, bottomS: 0x8e1d1d, accent: 0xf2f2a0, glasses: true,
};
const BLUE: Look = {
  skin: 0xf4cfb2, skinS: 0xdcae8e, hair: 0xe2c06a, hairS: 0xb8963f, hairH: 0xf5dc96, hairStyle: 'bun',
  brows: 0x9a7a3a, iris: 0x4f7bb0, outfit: 'overall', top: 0x2f6fd6, topS: 0x1f4b9a, bottom: 0x2a63c2, bottomS: 0x1c4485, accent: 0xf2f2a0, glasses: true,
};
const PARTY: Look[] = [
  { skin: 0xc68a62, skinS: 0xa56e4a, hair: 0x1d1716, hairS: 0x0f0c0b, hairH: 0x3a2e2a, hairStyle: 'curly', brows: 0x1a1414, iris: 0x3a2a1c, outfit: 'casual', top: 0xff5d8f, topS: 0xc93d6c, bottom: 0x2b3448, bottomS: 0x1d2433, accent: 0xffffff },
  { skin: 0xf2c6a4, skinS: 0xd9a483, hair: 0xa8452a, hairS: 0x7d3019, hairH: 0xcf6a44, hairStyle: 'bun', brows: 0x6d2e1b, iris: 0x4e8a5a, outfit: 'casual', top: 0x3ddc84, topS: 0x22a85e, bottom: 0x3b3f52, bottomS: 0x2a2d3b, accent: 0xffffff },
  { skin: 0xe8b590, skinS: 0xc98f6a, hair: 0x5a4130, hairS: 0x3d2b1f, hairH: 0x7a5a44, hairStyle: 'short', brows: 0x33261c, iris: 0x4a3a2a, outfit: 'casual', top: 0xffc53d, topS: 0xd49a1a, bottom: 0x1e3a5f, bottomS: 0x142840, accent: 0xffffff },
];

function drawPerson(scene: Phaser.Scene, key: string, o: Look, legPose: number, arms: Arms, jump = false): void {
  const a = new PixelArt(scene, key, 44, 88);
  const shoe = o.shoe ?? 0x111317;

  // Umhang (Super-Bugfixer) hinter dem Körper
  if (o.cape) {
    a.ctx.fillStyle = '#c4141c';
    a.ctx.beginPath(); a.ctx.moveTo(13, 30); a.ctx.lineTo(31, 30); a.ctx.lineTo(28, 72); a.ctx.lineTo(2, 80); a.ctx.lineTo(6, 52); a.ctx.closePath(); a.ctx.fill();
    a.r(4, 70, 6, 8, 0x8a0e14).r(9, 40, 3, 30, 0x8a0e14);
  }

  // Beine
  const legs: [number, number, number, number][] = jump
    ? [[12, 58, 22, 0], [24, 58, 18, 1]]
    : [[[14, 23], [9, 27], [16, 21], [11, 25]][legPose]].map(([b, f]) => [[b, 58, 26, 0], [f, 58, 26, 1]] as [number, number, number, number][])[0];
  legs.forEach(([x, y, h, front]) => {
    a.r(x, y, 8, h, front ? o.bottom : o.bottomS);
    if (front) a.r(x + 6, y, 2, h, o.bottomS);
    if (o.outfit === 'overall') a.r(x, y + 10, 8, 2, o.accent);
    if (o.shorts) { a.r(x + 1, y + 11, 6, h - 11, front ? o.skin : o.skinS); a.r(x, y + 10, 8, 1, o.bottomS); }
    if (o.outfit === 'cleanroom') a.r(x, y + h - 6, 8, 6, 0xdfe4ea); // Überschuhe
    a.r(x - (front ? 0 : 1), y + h, 10, 4, shoe).r(x + 1, y + h, 6, 1, o.outfit === 'eighties' ? 0xe31937 : 0x3a3f48);
  });

  // Rumpf
  a.r(11, 29, 25, 30, o.top);
  a.r(11, 29, 5, 30, o.topS);
  a.r(11, 56, 25, 3, o.topS);
  if (o.outfit === 'suit') {
    // Hemd als V-Ausschnitt
    for (let y = 0; y < 15; y++) { const half = Math.max(1, Math.round(6 - y * 0.4)); a.r(25 - half, 29 + y, half * 2, 1, 0xf4f6f8); }
    a.r(19, 29, 3, 3, 0xdfe4ea).r(28, 29, 3, 3, 0xdfe4ea); // Kragen
    a.r(23, 31, 4, 3, o.accent).r(24, 34, 2, 11, o.accent).r(24, 34, 1, 11, 0x2c3a5e); // Krawatte
    a.line(18, 30, 23, 44, 0x34446a, 2); a.line(31, 30, 26, 44, 0x34446a, 2); // Revers
    a.r(26, 49, 2, 2, 0x0b0f17).r(26, 54, 2, 2, 0x0b0f17); // Knöpfe
    a.r(30, 49, 5, 1, 0x34446a); // Tasche
  } else if (o.outfit === 'overall') {
    a.r(24, 29, 2, 28, o.topS); // Reißverschluss
    a.r(11, 44, 25, 3, o.accent);
    a.r(28, 33, 6, 4, 0xffffff).r(29, 34, 4, 1, 0x3b82f6); // Namensschild
  } else if (o.outfit === 'cleanroom') {
    a.r(24, 29, 2, 28, 0xaab4c0); // Reißverschluss
    a.r(28, 34, 6, 4, 0xffffff).r(29, 35, 4, 1, 0x3b82f6); // Ausweis
    a.r(11, 50, 25, 1, 0xdfe4ea);
  } else if (o.outfit === 'blaumann') {
    a.r(19, 29, 11, 3, 0xf4f6f8); // T-Shirt am Hals
    a.r(15, 29, 3, 12, 0x3e66b8).r(31, 29, 3, 12, 0x3e66b8); // Träger
    a.r(15, 39, 3, 3, o.accent).r(31, 39, 3, 3, o.accent); // Knöpfe
    a.r(18, 41, 14, 9, 0x24468a).r(18, 41, 14, 1, 0x3e66b8); // Latz-Tasche
    a.r(28, 37, 1, 6, 0xe31937).r(30, 37, 1, 6, 0xffc53d); // Stifte
  } else if (o.outfit === 'eighties') {
    a.r(11, 29, 25, 10, o.top); a.r(11, 39, 25, 7, o.accent); a.r(11, 46, 25, 13, o.topS); // Farbblöcke
    a.line(11, 39, 36, 39, 0xffffff, 1);
    a.r(20, 29, 9, 4, 0x7b3fe4).r(24, 29, 2, 30, 0xdfe4ea); // Kragen, Reißverschluss
  } else if (o.outfit === 'hawaii') {
    for (let y = 0; y < 8; y++) { const half = Math.max(1, Math.round(4 - y * 0.5)); a.r(25 - half, 29 + y, half * 2, 1, o.skin); } // offener Kragen
    a.r(17, 29, 4, 4, o.accent).r(29, 29, 4, 4, o.accent);
    [[14, 36], [27, 34], [20, 44], [31, 47], [15, 51], [24, 53], [33, 40]].forEach(([x, y], i) => {
      a.r(x, y, 3, 3, i % 2 ? 0xffffff : 0xffe08a).p(x + 1, y + 1, 0xe31937);
    });
  } else {
    a.r(20, 29, 9, 3, o.topS); // Ausschnitt
    a.r(16, 40, 14, 3, o.accent).r(16, 44, 14, 2, o.topS);
  }

  // Arme
  const sleeve = o.topS;
  const backArm = (): void => { a.r(7, 31, 6, 22, sleeve); a.r(7, 53, 6, 5, o.skinS); };
  if (arms === 'up1' || arms === 'up2') {
    const up = arms === 'up1';
    a.r(up ? 6 : 8, 12, 6, 20, sleeve).r(up ? 6 : 8, 7, 6, 5, o.skinS);
    a.r(up ? 33 : 31, 14, 6, 18, o.top).r(up ? 33 : 31, 9, 6, 5, o.skin);
  } else {
    backArm();
    if (arms === 'laptop') {
      a.r(31, 31, 6, 15, o.top).r(31, 43, 11, 5, o.top);
      a.r(28, 46, 16, 9, 0xaab6c4).r(28, 46, 16, 2, 0xdfe6ef).r(30, 49, 11, 3, 0x5cff9a);
      a.r(38, 43, 5, 4, o.skin);
    } else if (arms === 'cup') {
      a.r(31, 31, 6, 13, o.top).r(31, 41, 10, 5, o.top).r(38, 39, 5, 5, o.skin);
      a.r(37, 33, 7, 7, 0xffffff).r(43, 35, 1, 3, 0xffffff).r(38, 33, 5, 1, 0x6b3e1f);
      a.ctx.globalAlpha = 0.5; a.r(39, 29, 1, 3, 0xffffff).r(41, 28, 1, 3, 0xffffff); a.ctx.globalAlpha = 1;
    } else {
      a.r(31, 31, 6, 22, o.top).r(31, 53, 6, 5, o.skin);
    }
  }

  if (o.shortSleeves) {
    if (arms === 'up1' || arms === 'up2') {
      const up = arms === 'up1';
      a.r(up ? 6 : 8, 12, 6, 12, o.skinS).r(up ? 33 : 31, 14, 6, 10, o.skin);
    } else {
      a.r(7, 40, 6, 13, o.skinS);
      if (arms === 'down') a.r(31, 40, 6, 13, o.skin);
      else a.r(31, 40, 6, 3, o.skin);
    }
  }

  // Hals + Kopf
  a.r(20, 24, 9, 6, o.skinS);
  a.r(15, 6, 20, 20, o.skin);
  a.r(16, 5, 18, 22, o.skin);
  a.r(15, 6, 3, 19, o.skinS); // Wangenschatten links
  a.r(18, 25, 14, 2, o.skinS); // Kinn
  a.r(13, 13, 3, 7, o.skin).r(13, 14, 2, 5, o.skinS); // Ohr

  // Haare
  if (o.hairStyle === 'side') {
    a.r(15, 1, 20, 6, o.hair).r(14, 3, 3, 10, o.hair).r(33, 4, 3, 6, o.hair);
    a.r(17, 0, 14, 2, o.hair);
    a.r(20, 5, 15, 3, o.hair).r(30, 7, 5, 2, o.hair); // Tolle nach rechts
    a.r(19, 1, 3, 6, o.hairS); // Scheitel
    a.r(23, 1, 9, 1, o.hairH).r(25, 4, 8, 1, o.hairH);
    a.r(14, 9, 2, 5, o.hairS); // kurze Seiten
    a.r(31, 8, 3, 1, o.skin); // leicht hohe Stirn an der Schläfe
  } else if (o.hairStyle === 'short') {
    a.r(15, 2, 20, 6, o.hair).r(14, 4, 3, 10, o.hair).r(16, 1, 16, 2, o.hair).r(20, 2, 10, 1, o.hairH);
  } else if (o.hairStyle === 'bun') {
    a.r(15, 2, 20, 6, o.hair).r(14, 4, 3, 14, o.hair).r(16, 1, 16, 2, o.hair);
    a.circle(13, 5, 4, o.hair); a.r(11, 3, 3, 2, o.hairH); a.r(20, 2, 10, 1, o.hairH);
  } else {
    for (let i = 0; i < 9; i++) a.circle(15 + i * 2.4, 3 + (i % 2), 3, i % 3 ? o.hair : o.hairS);
    a.r(13, 5, 4, 10, o.hair);
  }

  // Gesicht (Blick nach rechts)
  a.r(21, 11, 5, 2, o.brows).r(28, 11, 5, 2, o.brows);
  a.r(21, 14, 4, 3, 0xffffff).r(28, 14, 4, 3, 0xffffff);
  a.r(23, 14, 2, 3, o.iris).r(30, 14, 2, 3, o.iris);
  a.p(24, 15, 0x14161a).p(31, 15, 0x14161a).p(23, 14, 0xffffff).p(30, 14, 0xffffff);
  a.r(27, 16, 2, 4, o.skinS).r(26, 19, 3, 1, o.skinS); // Nase
  a.p(21, 19, 0xe9a88c).p(33, 19, 0xe9a88c); // Wangen
  a.r(24, 21, 7, 2, 0xb8695a).r(25, 21, 5, 1, 0xffffff).p(23, 20, 0xb8695a).p(31, 20, 0xb8695a); // Lächeln
  a.r(25, 23, 5, 1, 0xd98f7a);
  // Kopf-Accessoires je Outfit
  if (o.outfit === 'cleanroom') {
    a.r(13, 0, 23, 6, 0xf4f6f8).r(12, 4, 5, 22, 0xf4f6f8).r(33, 4, 4, 22, 0xf4f6f8).r(12, 24, 25, 5, 0xf4f6f8); // Haube
    a.r(12, 4, 2, 22, 0xc9d0da).r(16, 0, 18, 1, 0xdfe4ea);
    a.r(18, 17, 16, 8, 0x9fd3ff).r(18, 17, 16, 1, 0xc8e9ff).r(18, 20, 16, 1, 0x7fbfe8).r(18, 23, 16, 1, 0x7fbfe8); // Mundschutz
  } else if (o.outfit === 'eighties') {
    a.r(14, 7, 22, 3, 0xe31937).r(14, 8, 22, 1, 0xffffff); // Stirnband
    a.r(20, 13, 15, 4, 0x111317).r(21, 13, 4, 1, 0x7b3fe4).r(29, 13, 4, 1, 0x7b3fe4); // Sonnenbrille
  } else if (o.outfit === 'hawaii') {
    a.r(19, 3, 15, 3, 0x111317).r(20, 3, 4, 1, 0x56607a).r(28, 3, 4, 1, 0x56607a); // Sonnenbrille im Haar
  } else if (o.outfit === 'blaumann') {
    a.r(11, 10, 2, 8, 0xffc53d).r(11, 10, 2, 1, 0xe31937); // Bleistift hinterm Ohr
  }
  if (o.glasses) { a.r(20, 13, 14, 1, 0x22262d).r(20, 13, 1, 5, 0x22262d).r(33, 13, 1, 5, 0x22262d).r(26, 13, 2, 2, 0x22262d); a.ctx.globalAlpha = 0.35; a.r(21, 14, 12, 3, 0x9fd8ff); a.ctx.globalAlpha = 1; }
  a.done();
}

// ------------------------------------------------------------------ Karosse (Rohbau ohne Räder, auf Skid)
function car(scene: Phaser.Scene, key: string, body: number, shade: number, hi: number): void {
  const a = new PixelArt(scene, key, 64, 28);
  // Skid
  a.r(2, 24, 60, 3, 0x3b414d); a.r(6, 21, 4, 3, 0x56607a); a.r(54, 21, 4, 3, 0x56607a);
  // Karosse
  const pts = [[4, 19], [4, 14], [10, 12], [20, 11], [26, 4], [44, 3], [52, 10], [60, 12], [61, 19]];
  a.ctx.fillStyle = '#' + body.toString(16).padStart(6, '0');
  a.ctx.beginPath(); pts.forEach(([x, y], i) => (i ? a.ctx.lineTo(x, y) : a.ctx.moveTo(x, y))); a.ctx.closePath(); a.ctx.fill();
  a.r(4, 17, 57, 3, shade);
  a.r(10, 12, 50, 1, hi);
  // Fensteröffnungen + Radhäuser (Rohbau)
  a.r(27, 5, 8, 6, 0x1a1f28); a.r(36, 5, 8, 6, 0x1a1f28); a.r(44, 6, 5, 5, 0x1a1f28);
  a.circle(15, 20, 5, 0x1a1f28); a.circle(50, 20, 5, 0x1a1f28);
  a.r(9, 20, 13, 2, 0x1a1f28); a.r(44, 20, 13, 2, 0x1a1f28);
  a.r(35, 6, 1, 11, shade); // Türfuge
  a.done();
}

// ------------------------------------------------------------------ Lackierroboter (3 Posen)
function robot(scene: Phaser.Scene, key: string, a1: number, a2: number, spray: boolean, W = 0xf2f3f5, S = 0xb7bfca, sprayCol = 0xd94a4a): void {
  const a = new PixelArt(scene, key, 44, 56);
  const D = 0x6a7383;
  a.r(10, 50, 20, 6, D); a.r(12, 46, 16, 5, S); a.r(13, 40, 14, 7, W); a.r(13, 40, 2, 7, S);
  const sx = 20, sy = 40;
  const ex = sx + Math.cos(a1) * 18, ey = sy - Math.sin(a1) * 18;
  const tx = ex + Math.cos(a2) * 16, ty = ey - Math.sin(a2) * 16;
  a.line(sx, sy, ex, ey, S, 6); a.line(sx, sy, ex, ey, W, 4);
  a.circle(Math.round(ex), Math.round(ey), 3, S);
  a.line(ex, ey, tx, ty, S, 4); a.line(ex, ey, tx, ty, W, 2);
  a.r(Math.round(tx) - 2, Math.round(ty) - 2, 5, 5, 0x2a2e35);
  a.circle(sx, sy, 4, D);
  a.r(14, 43, 6, 2, 0xe31937);
  if (spray) for (let i = 0; i < 14; i++) a.p(Math.round(tx + 3 + Math.random() * 7), Math.round(ty - 2 + Math.random() * 6), sprayCol);
  a.done();
}

// ------------------------------------------------------------------ Icons (12×12)
function icons(scene: Phaser.Scene): void {
  const mk = (key: string, f: (a: PixelArt) => void): void => { const a = new PixelArt(scene, key, 14, 14); f(a); a.done(); };
  mk('icon_trace', (a) => {
    a.r(0, 1, 14, 12, 0xdfe6ef); a.r(1, 2, 12, 10, 0x0e2a1c);
    [[2, 7], [4, 7], [5, 4], [7, 10], [8, 6], [9, 7], [11, 7]].reduce((p, c) => { a.line(p[0], p[1], c[0], c[1], 0x5cff9a, 1); return c; });
  });
  mk('icon_backup', (a) => {
    a.r(1, 1, 12, 12, 0x3b82f6); a.r(3, 1, 8, 4, 0xdfe6ef); a.r(8, 2, 2, 2, 0x3b82f6); a.r(3, 8, 8, 5, 0xf2f4f7);
    a.r(4, 9, 6, 1, 0x9aa5b4); a.r(4, 11, 6, 1, 0x9aa5b4);
  });
  mk('icon_coffee', (a) => {
    a.r(2, 5, 8, 8, 0xe31937).r(10, 7, 3, 4, 0xe31937).r(11, 8, 1, 2, 0xffffff).r(3, 5, 6, 2, 0x6b3e1f).r(1, 13, 11, 1, 0x56607a);
    a.r(4, 0, 1, 4, 0x9aa5b4).r(7, 1, 1, 3, 0x9aa5b4);
  });
  mk('icon_breakpoint', (a) => { a.circle(7, 7, 6, 0xe31937); a.r(4, 4, 2, 7, 0xffffff); a.r(8, 4, 2, 7, 0xffffff); });
  mk('icon_service', (a) => {
    a.line(2, 8, 2, 5, 0xdfe6ef, 2); a.line(2, 5, 5, 2, 0xdfe6ef, 2); a.line(5, 2, 9, 2, 0xdfe6ef, 2); a.line(9, 2, 12, 5, 0xdfe6ef, 2); a.line(12, 5, 12, 8, 0xdfe6ef, 2);
    a.r(0, 7, 4, 5, 0xffc53d); a.r(10, 7, 4, 5, 0xffc53d); a.r(9, 12, 3, 1, 0xdfe6ef);
  });
}

export function buildSprites(scene: Phaser.Scene): void {
  const looks: [string, Look, Arms][] = [['red', RED, 'down'], ['blue', BLUE, 'down']];
  OUTFITS.forEach((of) => {
    looks.push([`hero-${of.id}`, { ...HERO, ...of.look }, 'laptop']);
    looks.push([`super-${of.id}`, { ...SUPER, ...of.look }, 'cup']);
  });
  looks.forEach(([name, look, arms]) => {
    [0, 1, 2, 3].forEach((p) => drawPerson(scene, `${name}_${p}`, look, p, arms));
    drawPerson(scene, `${name}_jump`, look, 0, arms, true);
  });
  PARTY.forEach((look, i) => { drawPerson(scene, `dancer${i}_a`, look, 0, 'up1'); drawPerson(scene, `dancer${i}_b`, look, 2, 'up2'); });

  const anim = (key: string, frames: string[], rate: number): void => {
    if (!scene.anims.exists(key)) scene.anims.create({ key, frames: frames.map((k) => ({ key: k })), frameRate: rate, repeat: -1 });
  };
  OUTFITS.forEach((of) => {
    anim(`hero-${of.id}_walk`, [1, 2, 3, 2].map((i) => `hero-${of.id}_${i}`), 10);
    anim(`super-${of.id}_walk`, [1, 2, 3, 2].map((i) => `super-${of.id}_${i}`), 12);
  });
  anim('red_walk', ['red_1', 'red_2', 'red_3', 'red_2'], 7);
  anim('blue_walk', ['blue_1', 'blue_2', 'blue_3', 'blue_2'], 7);
  PARTY.forEach((_l, i) => anim(`dance${i}`, [`dancer${i}_a`, `dancer${i}_b`], 4 + i));

  car(scene, 'car_grey', 0x9aa1ab, 0x6f7681, 0xc8ced6);
  car(scene, 'car_red', 0xc4141c, 0x8a0e14, 0xff5a5f);
  car(scene, 'car_beige', 0xd8c49c, 0xa8946c, 0xf0e2c0);

  robot(scene, 'robot_0', 1.2, 0.2, true);
  robot(scene, 'robot_1', 1.0, -0.15, true);
  robot(scene, 'robot_2', 1.4, 0.5, true);
  robot(scene, 'robot_3', 0.6, -0.6, true);
  robot(scene, 'robot_4', 1.9, 1.2, true);
  robot(scene, 'robot_idle', 1.5, -0.4, false);
  // Schweißroboter (orange) für den Karosseriebau
  [[1.2, 0.2], [0.5, -0.8], [2.0, 1.4], [0.9, 0.9], [1.6, -0.9], [0.3, 0.4]].forEach(([a1, a2], i) =>
    robot(scene, `weld_${i}`, a1, a2, true, 0xff8a1a, 0xc4600e, 0xffe08a));
  robot(scene, 'weld_idle', 1.5, -0.4, false, 0xff8a1a, 0xc4600e);

  icons(scene);

  const blob = new PixelArt(scene, 'smoke', 8, 8);
  blob.r(2, 0, 4, 8, 0xffffff).r(0, 2, 8, 4, 0xffffff).r(1, 1, 6, 6, 0xffffff); blob.done();
  const px = new PixelArt(scene, 'px', 1, 1); px.r(0, 0, 1, 1, 0xffffff); px.done();

  const duck = new PixelArt(scene, 'duck', 12, 10);
  duck.r(1, 5, 9, 4, 0xffd23f).r(6, 1, 5, 5, 0xffd23f).r(11, 3, 1, 2, 0xff8a1a).p(9, 2, 0x111111).r(2, 6, 4, 1, 0xf2b91e);
  duck.done();

  // Pfeil für Hinweise
  const arrow = new PixelArt(scene, 'arrow', 11, 12);
  arrow.r(3, 0, 5, 6, 0xffc53d).r(0, 6, 11, 2, 0xffc53d).r(1, 8, 9, 1, 0xffc53d).r(2, 9, 7, 1, 0xffc53d).r(3, 10, 5, 1, 0xffc53d).r(4, 11, 3, 1, 0xffc53d);
  arrow.done();
}
