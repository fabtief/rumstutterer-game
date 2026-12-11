import '@fontsource/press-start-2p/latin-400.css';
import '@fontsource/press-start-2p/latin-ext-400.css';
import '@fontsource/vt323/latin-400.css';
import '@fontsource/vt323/latin-ext-400.css';
import './core/audio';
import Phaser from 'phaser';
import { H, W, ZOOM } from './config/game';
import { BootScene } from './scenes/BootScene';
import { FinaleScene } from './scenes/FinaleScene';
import { HighscoreScene } from './scenes/HighscoreScene';
import { MenuScene } from './scenes/MenuScene';
import { LevelScene } from './scenes/LevelScene';
import { UIScene } from './scenes/UIScene';

const game = new Phaser.Game({
  // ?canvas erzwingt den Canvas-Renderer (Fallback für sehr alte Geräte, auch für automatisierte Tests).
  type: new URLSearchParams(location.search).has('canvas') ? Phaser.CANVAS : Phaser.AUTO,
  parent: 'game',
  width: W * ZOOM,
  height: H * ZOOM,
  backgroundColor: '#0e1013',
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, fullscreenTarget: 'game' },
  dom: { createContainer: true },
  input: { activePointers: 2 },
  scene: [BootScene, MenuScene, LevelScene, UIScene, FinaleScene, HighscoreScene],
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, debug: false } },
});

(window as unknown as { __game: Phaser.Game }).__game = game;
