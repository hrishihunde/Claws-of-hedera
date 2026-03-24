import Phaser from 'phaser';
import { PLAYER_SPEED } from '../config.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player-walk-down', 0);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.5);
    this.body.setSize(16, 16);
    this.body.setOffset(8, 14);
    this.setDepth(10);

    this.cursors = scene.input.keyboard.createCursorKeys();
    this.wasd = {
      up: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
    };
    this.interactKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.spaceKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    this.facing = 'down';
    this.isMovementLocked = false;
  }

  update() {
    if (this.isMovementLocked) {
      this.body.setVelocity(0);
      this.anims.stop();
      return;
    }

    const up = this.cursors.up.isDown || this.wasd.up.isDown;
    const down = this.cursors.down.isDown || this.wasd.down.isDown;
    const left = this.cursors.left.isDown || this.wasd.left.isDown;
    const right = this.cursors.right.isDown || this.wasd.right.isDown;

    let vx = 0;
    let vy = 0;

    if (left) vx = -PLAYER_SPEED;
    else if (right) vx = PLAYER_SPEED;

    if (up) vy = -PLAYER_SPEED;
    else if (down) vy = PLAYER_SPEED;

    // Normalize diagonal movement
    if (vx !== 0 && vy !== 0) {
      const norm = Math.SQRT1_2;
      vx *= norm;
      vy *= norm;
    }

    this.body.setVelocity(vx, vy);

    // Animation
    if (vx !== 0 || vy !== 0) {
      if (Math.abs(vy) >= Math.abs(vx)) {
        if (vy < 0) {
          this.facing = 'up';
          this.play('walk-up', true);
        } else {
          this.facing = 'down';
          this.play('walk-down', true);
        }
      } else {
        this.facing = vx < 0 ? 'left' : 'right';
        this.play('walk-side', true);
        this.setFlipX(vx < 0);
      }
    } else {
      this.anims.stop();
      // Set idle frame based on facing direction
      switch (this.facing) {
        case 'up':
          this.setTexture('player-walk-up', 0);
          break;
        case 'down':
          this.setTexture('player-walk-down', 0);
          break;
        case 'left':
          this.setTexture('player-walk-side', 0);
          this.setFlipX(true);
          break;
        case 'right':
          this.setTexture('player-walk-side', 0);
          this.setFlipX(false);
          break;
      }
    }
  }

  isInteracting() {
    return Phaser.Input.Keyboard.JustDown(this.interactKey) ||
           Phaser.Input.Keyboard.JustDown(this.spaceKey);
  }

  lockMovement() {
    this.isMovementLocked = true;
    this.body.setVelocity(0);
  }

  unlockMovement() {
    this.isMovementLocked = false;
  }
}
