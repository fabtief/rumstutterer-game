import type Phaser from 'phaser';

/** Logischer Spielraum 960×540; gerendert wird doppelt so groß (ZOOM) für scharfe Pixel am Handy. */
export const W = 960;
export const H = 540;
export const ZOOM = 2;
/** Ein Grafik-Pixel = 2 Weltpixel (Pixel-Art-Raster 480×270). */
export const PX = 2;
/** Fußhöhe der Spielfigur. */
export const FLOOR_Y = 472;
/** Figuren (Spieler, Kollegen, Gäste) sind feiner gezeichnet und werden etwas größer dargestellt. */
export const CHAR_SCALE = 1.2;

export const GAME_TITLE = 'THE RUMSTUTTERER';
export const GAME_SUBTITLE = 'The Hunt for the Bug';
/** Optional: Name für die Geburtstagszeile im Finale. */
export const RECIPIENT_NAME: string = '';

export const FONT_TITLE = "'Press Start 2P', monospace";
export const FONT_BODY = "'VT323', monospace";

export const C = {
  ink: 0x0b0f17,
  panel: 0x121a2a,
  panel2: 0x22304a,
  line: 0x4a5a78,
  white: 0xf2f4f7,
  grey: 0x9aa5b4,
  red: 0xe31937,
  blue: 0x3b82f6,
  green: 0x3ddc84,
  yellow: 0xffc53d,
  orange: 0xff7a1a,
} as const;

export const hex = (n: number): string => '#' + n.toString(16).padStart(6, '0');

/** Feste Kamera im 960×540-Raum (Menüs, UI-Overlay). */
export function setupCamera(scene: Phaser.Scene, bg: number | null = C.ink): void {
  const cam = scene.cameras.main;
  cam.setZoom(ZOOM);
  cam.centerOn(W / 2, H / 2);
  cam.setRoundPixels(true);
  if (bg === null) cam.transparent = true;
  else cam.setBackgroundColor(bg);
}
