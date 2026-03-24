import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { VillageScene } from './scenes/VillageScene.js';
import { House1Scene } from './scenes/House1Scene.js';
import { House2Scene } from './scenes/House2Scene.js';
import { House3Scene } from './scenes/House3Scene.js';
import { House4Scene } from './scenes/House4Scene.js';
import { House5Scene } from './scenes/House5Scene.js';
import { House6Scene } from './scenes/House6Scene.js';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#1a1a2e',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [
    BootScene,
    TitleScene,
    VillageScene,
    House1Scene,
    House2Scene,
    House3Scene,
    House4Scene,
    House5Scene,
    House6Scene
  ]
};

const game = new Phaser.Game(config);
