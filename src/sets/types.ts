import type Phaser from 'phaser';

/** Untersuchbares Objekt in der Halle (Weltkoordinaten). */
export interface WorldObject {
  id: string;
  label: string;
  /** Mitte in x. */
  x: number;
  /** Breite (bestimmt die Reichweite zum Untersuchen). */
  w: number;
  /** Oberkante (für Beschriftung und Trefferfläche). */
  top: number;
}

export interface SetHandle {
  worldWidth: number;
  objects: WorldObject[];
  /** x-Positionen der Türen, durch die Kollegen kommen und gehen. */
  doors: number[];
  /** Punkt über der gestörten Anlage (Hinweispfeil). */
  faultPoint: { x: number; y: number };
  /** Startposition der Spielfigur. */
  startX: number;
  update(dt: number): void;
  /** Nothalt: Linie anhalten bzw. wieder starten. */
  setStopped(stop: boolean): void;
  openDoor(x: number): void;
  effect(name: string): void;
  fix(): void;
}

export interface SetDef {
  build(scene: Phaser.Scene): SetHandle;
}
