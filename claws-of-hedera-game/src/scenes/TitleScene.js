import Phaser from 'phaser';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    const w = this.cameras.main.width;
    const h = this.cameras.main.height;

    // Background gradient effect
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e);
    bg.fillRect(0, 0, w, h);

    // Title
    this.add.text(w / 2, h * 0.3, 'CLAWS OF HEDERA', {
      fontFamily: 'monospace',
      fontSize: '36px',
      color: '#4ade80',
      fontStyle: 'bold',
      shadow: { offsetX: 2, offsetY: 2, color: '#000', blur: 4, fill: true }
    }).setOrigin(0.5);

    // Subtitle
    this.add.text(w / 2, h * 0.42, 'The Agentic Skill Marketplace', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#94a3b8'
    }).setOrigin(0.5);

    // Blinking "Press Start" text
    const startText = this.add.text(w / 2, h * 0.65, '[ Press ENTER or SPACE to begin ]', {
      fontFamily: 'monospace',
      fontSize: '16px',
      color: '#fbbf24'
    }).setOrigin(0.5);

    this.tweens.add({
      targets: startText,
      alpha: 0.3,
      duration: 800,
      yoyo: true,
      repeat: -1
    });

    // Credits
    this.add.text(w / 2, h * 0.85, 'Hedera Hello Future Apex Hackathon 2026', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#64748b'
    }).setOrigin(0.5);

    // Input
    this.input.keyboard.on('keydown-ENTER', () => this.startGame());
    this.input.keyboard.on('keydown-SPACE', () => this.startGame());
  }

  startGame() {
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.on('camerafadeoutcomplete', () => {
      this.scene.start('VillageScene');
    });
  }
}
