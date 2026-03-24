import Phaser from 'phaser';

export class NPC extends Phaser.GameObjects.Container {
  constructor(scene, x, y, name, color, size = 12, type = 'circle') {
    super(scene, x, y);

    scene.add.existing(this);
    this.setDepth(10);

    this.npcName = name;
    this.npcColor = color;

    const gfx = scene.add.graphics();

    if (type === 'lobster') {
      this.drawLobster(gfx, size);
    } else {
      gfx.fillStyle(color, 1);
      gfx.fillCircle(0, 0, size);
      gfx.lineStyle(2, 0xffffff, 0.5);
      gfx.strokeCircle(0, 0, size);
    }
    this.add(gfx);

    // Name label
    this.nameLabel = scene.add.text(0, -size - 14, name, {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#ffffff',
      backgroundColor: '#00000088',
      padding: { x: 4, y: 2 }
    }).setOrigin(0.5);
    this.add(this.nameLabel);

    // "Press E/Space" prompt
    this.prompt = scene.add.text(0, size + 10, '[E / Space]', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#fbbf24',
      backgroundColor: '#000000aa',
      padding: { x: 3, y: 1 }
    }).setOrigin(0.5).setVisible(false);
    this.add(this.prompt);

    // Idle bob
    scene.tweens.add({
      targets: this,
      y: y - 2,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Physics body for overlap
    scene.physics.add.existing(this, true);
    this.body.setSize(size * 3, size * 3);
    this.body.setOffset(-size * 1.5, -size * 1.5);

    this.interacted = false;
  }

  drawLobster(gfx, size) {
    const s = size / 12; // scale factor

    // Body (oval)
    gfx.fillStyle(0xcc2222, 1);
    gfx.fillEllipse(0, 0, 18 * s, 22 * s);

    // Head
    gfx.fillStyle(0xdd3333, 1);
    gfx.fillEllipse(0, -10 * s, 14 * s, 10 * s);

    // Eyes (white + black)
    gfx.fillStyle(0xffffff, 1);
    gfx.fillCircle(-5 * s, -14 * s, 3 * s);
    gfx.fillCircle(5 * s, -14 * s, 3 * s);
    gfx.fillStyle(0x000000, 1);
    gfx.fillCircle(-5 * s, -14 * s, 1.5 * s);
    gfx.fillCircle(5 * s, -14 * s, 1.5 * s);

    // Eye stalks
    gfx.lineStyle(2 * s, 0xcc2222);
    gfx.lineBetween(-4 * s, -12 * s, -5 * s, -14 * s);
    gfx.lineBetween(4 * s, -12 * s, 5 * s, -14 * s);

    // Left claw
    gfx.fillStyle(0xdd3333, 1);
    gfx.fillEllipse(-14 * s, -4 * s, 10 * s, 7 * s);
    // Claw pincer gap
    gfx.lineStyle(1.5 * s, 0x991111);
    gfx.lineBetween(-18 * s, -5 * s, -14 * s, -4 * s);
    // Left arm
    gfx.lineStyle(3 * s, 0xcc2222);
    gfx.lineBetween(-8 * s, -2 * s, -11 * s, -4 * s);

    // Right claw
    gfx.fillStyle(0xdd3333, 1);
    gfx.fillEllipse(14 * s, -4 * s, 10 * s, 7 * s);
    // Claw pincer gap
    gfx.lineStyle(1.5 * s, 0x991111);
    gfx.lineBetween(18 * s, -5 * s, 14 * s, -4 * s);
    // Right arm
    gfx.lineStyle(3 * s, 0xcc2222);
    gfx.lineBetween(8 * s, -2 * s, 11 * s, -4 * s);

    // Legs (3 per side)
    gfx.lineStyle(2 * s, 0xaa1111);
    for (let i = 0; i < 3; i++) {
      const ly = (i * 5 - 2) * s;
      gfx.lineBetween(-8 * s, ly, -13 * s, ly + 4 * s);
      gfx.lineBetween(8 * s, ly, 13 * s, ly + 4 * s);
    }

    // Tail
    gfx.fillStyle(0xbb2222, 1);
    gfx.fillTriangle(0, 10 * s, -6 * s, 16 * s, 6 * s, 16 * s);

    // Belly highlight
    gfx.fillStyle(0xff6644, 0.3);
    gfx.fillEllipse(0, 2 * s, 8 * s, 12 * s);
  }

  showPrompt() {
    this.prompt.setVisible(true);
  }

  hidePrompt() {
    this.prompt.setVisible(false);
  }
}
