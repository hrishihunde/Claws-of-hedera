import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { Follower } from '../entities/Follower.js';
import { TILE_SIZE } from '../config.js';
import { DialogueBox } from '../ui/DialogueBox.js';
import { TerminalOverlay } from '../ui/TerminalOverlay.js';
import gameState from '../services/GameState.js';

const ROOM_W = 50;
const ROOM_H = 38;

export class InteriorBase extends Phaser.Scene {
  constructor(key, config = {}) {
    super(key);
    this.roomLabel = config.label || key;
    this.roomColor = config.wallColor || 0x5c4033;
    this.floorColor = config.floorColor || 0xc4a882;
    this.actNumber = config.actNumber || 0;
  }

  init(data) {
    this.returnX = data.returnX || 480;
    this.returnY = data.returnY || 360;
  }

  create() {
    this.dialogueActive = false;

    const worldW = ROOM_W * TILE_SIZE;
    const worldH = ROOM_H * TILE_SIZE;

    const doorX = Math.floor(ROOM_W / 2);
    const doorY = ROOM_H - 1;

    // Check if this house has a background image
    const interiorKey = `interior${this.actNumber}`;
    const hasInteriorBg = this.textures.exists(interiorKey);

    if (hasInteriorBg) {
      // Use the generated interior background image
      this.add.image(0, 0, interiorKey).setOrigin(0, 0).setDepth(0);
    } else {
      // Fallback: procedural floor/walls
      const gfx = this.add.graphics();
      gfx.fillStyle(this.floorColor, 1);
      gfx.fillRect(TILE_SIZE, TILE_SIZE, (ROOM_W - 2) * TILE_SIZE, (ROOM_H - 2) * TILE_SIZE);
      gfx.fillStyle(this.roomColor, 1);
      for (let x = 0; x < ROOM_W; x++) {
        gfx.fillRect(x * TILE_SIZE, 0, TILE_SIZE, TILE_SIZE);
        gfx.fillRect(x * TILE_SIZE, (ROOM_H - 1) * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
      for (let y = 0; y < ROOM_H; y++) {
        gfx.fillRect(0, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        gfx.fillRect((ROOM_W - 1) * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
      gfx.fillStyle(0xDAA520, 1);
      gfx.fillRect(doorX * TILE_SIZE, doorY * TILE_SIZE, TILE_SIZE * 2, TILE_SIZE);
    }

    // Wall collision
    this.wallGroup = this.physics.add.staticGroup();
    for (let x = 0; x < ROOM_W; x++) {
      for (let y = 0; y < ROOM_H; y++) {
        if (x === 0 || x === ROOM_W - 1 || y === 0 || y === ROOM_H - 1) {
          if (y === doorY && (x === doorX || x === doorX + 1)) continue;
          const wall = this.add.rectangle(
            x * TILE_SIZE + TILE_SIZE / 2,
            y * TILE_SIZE + TILE_SIZE / 2,
            TILE_SIZE, TILE_SIZE
          ).setVisible(false);
          this.wallGroup.add(wall);
        }
      }
    }

    // Exit zone
    this.exitZone = this.add.rectangle(
      doorX * TILE_SIZE + TILE_SIZE,
      (doorY + 1) * TILE_SIZE,
      TILE_SIZE * 2,
      TILE_SIZE
    ).setVisible(false);
    this.physics.add.existing(this.exitZone, true);

    // Player spawns well above door (scaled up for interior)
    this.player = new Player(this, doorX * TILE_SIZE + TILE_SIZE, (doorY - 6) * TILE_SIZE);
    this.player.setScale(3);
    this.physics.add.collider(this.player, this.wallGroup);

    // Delay exit zone activation so player doesn't auto-exit on spawn
    this.exitEnabled = false;
    this.time.delayedCall(500, () => {
      this.exitEnabled = true;
    });
    this.physics.add.overlap(this.player, this.exitZone, () => {
      if (this.exitEnabled) this.handleExit();
    }, null, this);

    // Camera — follow player within room bounds
    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.physics.world.setBounds(0, 0, worldW, worldH + TILE_SIZE);
    this.player.setCollideWorldBounds(true);

    // Room label (positioned in world space, centered top)
    this.add.text(worldW / 2, TILE_SIZE * 2, this.roomLabel, {
      fontFamily: 'monospace',
      fontSize: '16px',
      color: '#4ade80',
      backgroundColor: '#1a1a2ecc',
      padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(20);

    // Act indicator
    if (this.actNumber > 0) {
      this.add.text(worldW / 2, TILE_SIZE * 4, `Act ${this.actNumber}`, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#fbbf24',
        backgroundColor: '#1a1a2ecc',
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setDepth(20);
    }

    // UI systems
    this.dialogueBox = new DialogueBox(this);
    this.terminal = new TerminalOverlay(this);

    // Spawn follower lobsters if houses are complete
    this.follower = null;
    this.follower2 = null;
    if (gameState.isCompleted(1)) {
      this.follower = new Follower(this, doorX * TILE_SIZE + TILE_SIZE + 30, (doorY - 6) * TILE_SIZE);
      this.follower.setScale(3);
      if (gameState.isCompleted(3)) {
        this.follower2 = new Follower(this, doorX * TILE_SIZE + TILE_SIZE - 30, (doorY - 6) * TILE_SIZE, 0x22c55e, 'MumbaiLocal 🦞');
        this.follower2.setScale(3);
      }
    }

    // Controls HUD (top of screen)
    this.add.text(worldW / 2, TILE_SIZE * 0.3, 'WASD: Move  |  E/Space: Interact  |  ESC: Exit House', {
      fontFamily: 'monospace', fontSize: '10px', color: '#94a3b8',
      backgroundColor: '#1a1a2ecc', padding: { x: 8, y: 3 }
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(2000);

    // ESC — force exit house (cancels dialogue/terminal)
    this.input.keyboard.on('keydown-ESC', () => this.forceExit());

    this.cameras.main.fadeIn(300);
    this.isExiting = false;

    // Let subclasses add content
    this.createContent();
  }

  createContent() {
    // Override in subclasses
  }

  setupNPCInteraction(npc, dialogueArray, onComplete) {
    this.physics.add.overlap(this.player, npc, () => {
      if (!this.dialogueActive) {
        npc.showPrompt();
        if (this.player.isInteracting() && !npc.interacted) {
          npc.hidePrompt();
          this.dialogueBox.show(dialogueArray, onComplete);
        }
      }
    });
  }

  setupObjectInteraction(object, onInteract) {
    this.physics.add.overlap(this.player, object, () => {
      if (!this.dialogueActive && this.player.isInteracting()) {
        onInteract();
      }
    });
  }

  showNotification(text, duration = 2000) {
    const cam = this.cameras.main;
    const notif = this.add.text(cam.width / 2, cam.height / 2 - 40, text, {
      fontFamily: 'monospace',
      fontSize: '16px',
      color: '#fbbf24',
      backgroundColor: '#000000cc',
      padding: { x: 16, y: 8 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(2000).setAlpha(0);

    this.tweens.add({
      targets: notif,
      alpha: 1,
      y: cam.height / 2 - 60,
      duration: 400,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.time.delayedCall(duration, () => {
          this.tweens.add({
            targets: notif,
            alpha: 0,
            y: cam.height / 2 - 80,
            duration: 300,
            onComplete: () => notif.destroy()
          });
        });
      }
    });
  }

  forceExit() {
    if (this.isExiting) return;

    // Cancel any active dialogue
    if (this.dialogueBox && this.dialogueBox.isActive) {
      this.dialogueBox.forceClose();
    }
    // Cancel any active terminal
    if (this.terminal && this.terminal.isActive) {
      this.terminal.forceClose();
    }

    this.dialogueActive = false;
    if (this.player) this.player.unlockMovement();

    this.isExiting = true;
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.on('camerafadeoutcomplete', () => {
      this.scene.start('VillageScene', {
        spawnX: this.returnX,
        spawnY: this.returnY
      });
    });
  }

  handleExit() {
    if (this.isExiting || this.dialogueActive) return;
    this.isExiting = true;
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.on('camerafadeoutcomplete', () => {
      this.scene.start('VillageScene', {
        spawnX: this.returnX,
        spawnY: this.returnY
      });
    });
  }

  update() {
    if (this.player) this.player.update();
    if (this.followersFollow !== false) {
      if (this.follower && this.player) {
        this.follower.followPlayer(this.player);
      }
      if (this.follower2 && this.follower) {
        this.follower2.followTarget(this.follower);
      }
    }
  }
}
