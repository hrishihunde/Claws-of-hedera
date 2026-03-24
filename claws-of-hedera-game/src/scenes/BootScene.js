import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // --- Loading bar ---
    const w = this.cameras.main.width;
    const h = this.cameras.main.height;
    const barW = 320;
    const barH = 20;
    const barX = (w - barW) / 2;
    const barY = h / 2;

    const bg = this.add.graphics();
    bg.fillStyle(0x333333, 1);
    bg.fillRect(barX, barY, barW, barH);

    const fill = this.add.graphics();
    this.load.on('progress', (val) => {
      fill.clear();
      fill.fillStyle(0x4ade80, 1);
      fill.fillRect(barX + 2, barY + 2, (barW - 4) * val, barH - 4);
    });

    const loadText = this.add.text(w / 2, barY - 30, 'Loading Hedera Village...', {
      fontFamily: 'monospace',
      fontSize: '16px',
      color: '#4ade80'
    }).setOrigin(0.5);

    // --- Player sprites ---
    this.load.spritesheet('player-walk-down', 'assets/sprites/player-walk-down.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('player-walk-up', 'assets/sprites/player-walk-up.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('player-walk-side', 'assets/sprites/player-walk-side.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('player-run-down', 'assets/sprites/player-run-down.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('player-run-up', 'assets/sprites/player-run-up.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('player-run-side', 'assets/sprites/player-run-side.png', { frameWidth: 32, frameHeight: 32 });

    // --- Environment ---
    this.load.image('tiles', 'assets/tilesets/tiles.png');
    this.load.image('tree', 'assets/tilesets/tree.png');
    this.load.image('shrub', 'assets/tilesets/shrub.png');

    // --- House sprites ---
    this.load.image('house1', 'assets/objects/house1.png');
    this.load.image('house2', 'assets/objects/house2.png');
    this.load.image('house3', 'assets/objects/house3.png');
    this.load.image('house4', 'assets/objects/house4.png');
    this.load.image('house5', 'assets/objects/house5.png');
    this.load.image('house6', 'assets/objects/house6.png');

    // --- Interior backgrounds ---
    this.load.image('interior1', 'assets/objects/interior1.png');
    this.load.image('interior2', 'assets/objects/interior2.png');
    this.load.image('interior3', 'assets/objects/interior3.png');
    this.load.image('interior4', 'assets/objects/interior4.png');
    this.load.image('interior5', 'assets/objects/interior5.png');
    this.load.image('interior6', 'assets/objects/interior6.png');
  }

  create() {
    // --- Player animations ---
    this.anims.create({
      key: 'walk-down',
      frames: this.anims.generateFrameNumbers('player-walk-down', { start: 0, end: 7 }),
      frameRate: 10,
      repeat: -1
    });
    this.anims.create({
      key: 'walk-up',
      frames: this.anims.generateFrameNumbers('player-walk-up', { start: 0, end: 7 }),
      frameRate: 10,
      repeat: -1
    });
    this.anims.create({
      key: 'walk-side',
      frames: this.anims.generateFrameNumbers('player-walk-side', { start: 0, end: 7 }),
      frameRate: 10,
      repeat: -1
    });
    this.anims.create({
      key: 'run-down',
      frames: this.anims.generateFrameNumbers('player-run-down', { start: 0, end: 7 }),
      frameRate: 12,
      repeat: -1
    });
    this.anims.create({
      key: 'run-up',
      frames: this.anims.generateFrameNumbers('player-run-up', { start: 0, end: 7 }),
      frameRate: 12,
      repeat: -1
    });
    this.anims.create({
      key: 'run-side',
      frames: this.anims.generateFrameNumbers('player-run-side', { start: 0, end: 7 }),
      frameRate: 12,
      repeat: -1
    });

    this.scene.start('TitleScene');
  }
}
