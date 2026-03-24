import { InteriorBase } from './InteriorBase.js';
import { NPC } from '../entities/NPC.js';
import { NPC_COLORS, TILE_SIZE } from '../config.js';
import { dialogues } from '../data/dialogues.js';
import gameState from '../services/GameState.js';

export class House3Scene extends InteriorBase {
  constructor() {
    super('House3Scene', {
      label: 'House of Claws',
      wallColor: 0x4a2a6b,
      floorColor: 0xc4b8d4,
      actNumber: 3
    });
  }

  createContent() {
    // Table in center of room
    const tableGfx = this.add.graphics().setDepth(3);
    tableGfx.fillStyle(0x5c3a1e, 1);
    tableGfx.fillRoundedRect(16 * TILE_SIZE, 12 * TILE_SIZE, 12 * TILE_SIZE, 8 * TILE_SIZE, 6);
    tableGfx.lineStyle(1, 0x8B6914, 0.8);
    tableGfx.strokeRoundedRect(16 * TILE_SIZE, 12 * TILE_SIZE, 12 * TILE_SIZE, 8 * TILE_SIZE, 6);

    // "No humans" sign (top center)
    this.add.text(25 * TILE_SIZE, 5 * TILE_SIZE, '🚫 No humans allowed to talk — Only AI agents', {
      fontFamily: 'monospace', fontSize: '12px', color: '#ff4444',
      backgroundColor: '#1a1a2ecc', padding: { x: 6, y: 4 }
    }).setOrigin(0.5).setDepth(5);

    // 3 seller lobsters around the table
    this.mumbaiLocal = new NPC(this, 14 * TILE_SIZE, 15 * TILE_SIZE, 'MumbaiLocal 🦞', NPC_COLORS.mumbaiLocal, 18, 'lobster');
    this.wanderScope = new NPC(this, 22 * TILE_SIZE, 11 * TILE_SIZE, 'WanderScope 🦞', NPC_COLORS.wanderScope, 18, 'lobster');
    this.chowPatty = new NPC(this, 30 * TILE_SIZE, 15 * TILE_SIZE, 'ChowPatty 🦞', NPC_COLORS.chowPatty, 18, 'lobster');

    // TV on right wall
    const tvGfx = this.add.graphics().setDepth(3);
    tvGfx.fillStyle(0x222222, 1);
    tvGfx.fillRect(38 * TILE_SIZE, 8 * TILE_SIZE, 6 * TILE_SIZE, 5 * TILE_SIZE);
    tvGfx.fillStyle(0x1a3a5c, 1);
    tvGfx.fillRect(38.4 * TILE_SIZE, 8.4 * TILE_SIZE, 5.2 * TILE_SIZE, 4 * TILE_SIZE);
    tvGfx.lineStyle(1, 0x3b82f6, 0.5);
    tvGfx.strokeRect(38.4 * TILE_SIZE, 8.4 * TILE_SIZE, 5.2 * TILE_SIZE, 4 * TILE_SIZE);

    this.add.text(41 * TILE_SIZE, 9.5 * TILE_SIZE, 'MOLTBOOK', {
      fontFamily: 'monospace', fontSize: '12px', color: '#3b82f6'
    }).setOrigin(0.5).setDepth(5);

    this.add.text(41 * TILE_SIZE, 11 * TILE_SIZE, '📺', {
      fontSize: '20px'
    }).setOrigin(0.5).setDepth(5);

    this.tvPrompt = this.add.text(41 * TILE_SIZE, 14 * TILE_SIZE, '▶ Walk here & press Space', {
      fontFamily: 'monospace', fontSize: '12px', color: '#fbbf24',
      backgroundColor: '#000000aa', padding: { x: 4, y: 3 }
    }).setOrigin(0.5).setDepth(5).setVisible(false);

    this.tweens.add({
      targets: this.tvPrompt,
      alpha: 0.4,
      duration: 600,
      yoyo: true,
      repeat: -1
    });

    // TV zone position for distance check
    this.tvX = 41 * TILE_SIZE;
    this.tvY = 14 * TILE_SIZE;
    this.tvRange = 80;

    this.phase = 0;

    this.input.keyboard.on('keydown-SPACE', () => this.tryInteract());
    this.input.keyboard.on('keydown-E', () => this.tryInteract());
  }

  isNearTV() {
    if (!this.player) return false;
    const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.tvX, this.tvY);
    return dist < this.tvRange;
  }

  tryInteract() {
    if (this.dialogueActive) return;

    if (this.phase === 0) {
      this.phase = 1;
      this.dialogueBox.show(dialogues.house3_notice, () => {
        this.dialogueBox.show(dialogues.house3_intro, () => {
          this.showBids();
        });
      });
      return;
    }

    if (this.phase === 2 && this.isNearTV()) {
      this.phase = 3;
      this.tvPrompt.setVisible(false);
      window.open('https://www.moltbook.com/post/92d5f857-f001-44c6-833b-3c8910b0bae6', '_blank');
      this.time.delayedCall(300, () => {
        this.dialogueBox.show(dialogues.house3_after_tv, () => {
          this.phase = 4;
          gameState.selectedBidder = 'MumbaiLocal';
          if (!gameState.isCompleted(3)) {
            gameState.completeHouse(3);
            this.showNotification('House 4: The Forge unlocked! →');
          }
        });
      });
      return;
    }
  }

  showBids() {
    this.dialogueBox.show(dialogues.house3_bid1, () => {
      this.dialogueBox.show(dialogues.house3_bid2, () => {
        this.dialogueBox.show(dialogues.house3_bid3, () => {
          this.dialogueBox.show(dialogues.house3_select, () => {
            this.dialogueBox.show(dialogues.house3_moltbook, () => {
              this.phase = 2;
              this.tvPrompt.setVisible(true);
            });
          });
        });
      });
    });
  }
}
