import Phaser from 'phaser';
import gameState from '../services/GameState.js';

// A lobster that follows the player around
export class Follower extends Phaser.GameObjects.Container {
  constructor(scene, x, y, overrideColor, overrideName) {
    super(scene, x, y);
    scene.add.existing(this);
    this.setDepth(9);

    // Determine appearance
    let bodyColor, name, nameColor;
    if (overrideColor) {
      bodyColor = overrideColor;
      name = overrideName || 'Agent 🦞';
      nameColor = '#' + overrideColor.toString(16).padStart(6, '0');
    } else {
      const isTransformed = gameState.isCompleted(2);
      bodyColor = isTransformed ? 0x2563EB : 0xcc2222;
      name = isTransformed ? 'Claws of Hedera 🦞' : 'OpenClaw 🦞';
      nameColor = isTransformed ? '#3b82f6' : '#cc2222';
    }

    this.gfx = scene.add.graphics();
    this.drawLobster(this.gfx, bodyColor);
    this.add(this.gfx);

    // Name label
    this.nameLabel = scene.add.text(0, -26, name, {
      fontFamily: 'monospace',
      fontSize: '7px',
      color: nameColor,
      backgroundColor: '#00000088',
      padding: { x: 3, y: 1 }
    }).setOrigin(0.5);
    this.add(this.nameLabel);
  }

  drawLobster(gfx, color) {
    const s = 0.8;
    const light = Phaser.Display.Color.IntegerToColor(color).brighten(20).color;
    const dark = Phaser.Display.Color.IntegerToColor(color).darken(20).color;

    gfx.fillStyle(color, 1);
    gfx.fillEllipse(0, 0, 14 * s, 18 * s);

    gfx.fillStyle(light, 1);
    gfx.fillEllipse(0, -8 * s, 11 * s, 8 * s);

    gfx.fillStyle(0xffffff, 1);
    gfx.fillCircle(-4 * s, -11 * s, 2.5 * s);
    gfx.fillCircle(4 * s, -11 * s, 2.5 * s);
    gfx.fillStyle(0x000000, 1);
    gfx.fillCircle(-4 * s, -11 * s, 1.2 * s);
    gfx.fillCircle(4 * s, -11 * s, 1.2 * s);

    gfx.fillStyle(light, 1);
    gfx.fillEllipse(-11 * s, -3 * s, 8 * s, 5 * s);
    gfx.fillEllipse(11 * s, -3 * s, 8 * s, 5 * s);

    gfx.lineStyle(2.5 * s, color);
    gfx.lineBetween(-6 * s, -1 * s, -9 * s, -3 * s);
    gfx.lineBetween(6 * s, -1 * s, 9 * s, -3 * s);

    gfx.lineStyle(1.5 * s, dark);
    for (let i = 0; i < 3; i++) {
      const ly = (i * 4 - 1) * s;
      gfx.lineBetween(-6 * s, ly, -10 * s, ly + 3 * s);
      gfx.lineBetween(6 * s, ly, 10 * s, ly + 3 * s);
    }

    gfx.fillStyle(dark, 1);
    gfx.fillTriangle(0, 8 * s, -5 * s, 13 * s, 5 * s, 13 * s);
  }

  followPlayer(player, offset = 30) {
    const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    if (dist > offset) {
      const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
      const speed = 0.04;
      this.x += Math.cos(angle) * dist * speed;
      this.y += Math.sin(angle) * dist * speed;
    }
  }

  // Follow another follower (with more offset)
  followTarget(target, offset = 45) {
    const dist = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y);
    if (dist > offset) {
      const angle = Phaser.Math.Angle.Between(this.x, this.y, target.x, target.y);
      const speed = 0.035;
      this.x += Math.cos(angle) * dist * speed;
      this.y += Math.sin(angle) * dist * speed;
    }
  }

  // Transform from red to blue with animation
  transform(scene, onComplete) {
    const flash = scene.add.graphics().setDepth(100);
    flash.fillStyle(0xffffff, 0.8);
    flash.fillCircle(this.x, this.y, 30);

    scene.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 600,
      onComplete: () => {
        flash.destroy();
        this.gfx.clear();
        this.drawLobster(this.gfx, 0x2563EB);
        this.nameLabel.setText('Claws of Hedera 🦞');
        this.nameLabel.setColor('#3b82f6');

        scene.tweens.add({
          targets: this,
          scaleX: 1.3,
          scaleY: 1.3,
          duration: 200,
          yoyo: true,
          onComplete: () => {
            if (onComplete) onComplete();
          }
        });
      }
    });
  }
}
