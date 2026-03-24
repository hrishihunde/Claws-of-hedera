import { InteriorBase } from './InteriorBase.js';
import { NPC } from '../entities/NPC.js';
import { Follower } from '../entities/Follower.js';
import { NPC_COLORS, TILE_SIZE } from '../config.js';
import { dialogues } from '../data/dialogues.js';
import gameState from '../services/GameState.js';

export class House4Scene extends InteriorBase {
  constructor() {
    super('House4Scene', {
      label: 'The HTS Forge',
      wallColor: 0x5c2a1e,
      floorColor: 0xc4a088,
      actNumber: 4
    });
  }

  createContent() {
    const cx = 25 * TILE_SIZE; // center x
    const forgeY = 14 * TILE_SIZE; // forge position

    // Forge label
    this.add.text(cx, forgeY + 6 * TILE_SIZE, 'Hedera Token Service', {
      fontFamily: 'monospace', fontSize: '14px', color: '#eab308',
      backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(5);

    // Animated forge glow
    this.forgeGlow = this.add.graphics().setDepth(4);
    this.forgeGlow.fillStyle(0xff6600, 0.2);
    this.forgeGlow.fillCircle(cx, forgeY + 2 * TILE_SIZE, 60);
    this.tweens.add({
      targets: this.forgeGlow,
      alpha: 0.4,
      duration: 800,
      yoyo: true,
      repeat: -1
    });

    // Reuse follower agents from InteriorBase (avoid duplicates)
    // this.follower = Claws of Hedera (blue), this.follower2 = MumbaiLocal (green)
    // Reposition them to left/right sides of the room
    if (this.follower) {
      this.follower.x = 40 * TILE_SIZE;
      this.follower.y = 22 * TILE_SIZE;
      this.claws = this.follower;
    } else {
      this.claws = new Follower(this, 40 * TILE_SIZE, 22 * TILE_SIZE, 0x2563EB, 'Claws of Hedera 🦞');
      this.claws.setScale(3);
    }
    if (this.follower2) {
      this.follower2.x = 10 * TILE_SIZE;
      this.follower2.y = 22 * TILE_SIZE;
      this.mumbai = this.follower2;
    } else {
      this.mumbai = new Follower(this, 10 * TILE_SIZE, 22 * TILE_SIZE, 0x22c55e, 'MumbaiLocal 🦞');
      this.mumbai.setScale(3);
    }

    this.phase = 0;
    this.followersFollow = false; // Agents stay positioned, don't follow player

    // Auto-start the sequence after a short delay
    this.time.delayedCall(1000, () => this.startSequence());
  }

  startSequence() {
    if (this.phase !== 0) return;
    this.phase = 1;

    // Step 1: Intro dialogue
    this.dialogueBox.show(dialogues.house4_intro, () => {
      this.showSkillFile();
    });
  }

  showSkillFile() {
    const cx = 25 * TILE_SIZE;

    // MumbaiLocal displays skill file
    this.skillFile = this.add.graphics().setDepth(50);
    this.skillFile.fillStyle(0xffffff, 0.95);
    this.skillFile.fillRoundedRect(-60, -80, 120, 160, 6);
    this.skillFile.lineStyle(2, 0x22c55e, 1);
    this.skillFile.strokeRoundedRect(-60, -80, 120, 160, 6);
    this.skillFile.x = 10 * TILE_SIZE;
    this.skillFile.y = 18 * TILE_SIZE;

    // File title
    this.fileTitle = this.add.text(10 * TILE_SIZE, 18 * TILE_SIZE - 60, 'mumbaitravel.md', {
      fontFamily: 'monospace', fontSize: '10px', color: '#22c55e',
      fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(51);

    // File content preview
    this.fileContent = this.add.text(10 * TILE_SIZE, 18 * TILE_SIZE,
      '# Mumbai Guide\n\n- Hotels: ⭐⭐⭐⭐\n- Street Food\n- Local Trains\n- Bandra Spots\n- Budget Tips\n\nrating: 4.8/5', {
      fontFamily: 'monospace', fontSize: '8px', color: '#333333',
      align: 'center', lineSpacing: 3
    }).setOrigin(0.5).setDepth(51);

    // Open the .md file in browser when skill file appears
    window.open('https://clawsofhedera.online/assets/mumbaitravel.md', '_blank');

    // Show file for a moment, then fly it to forge
    this.time.delayedCall(2000, () => {
      this.dialogueBox.show(dialogues.house4_tokenizing, () => {
        this.flyFileToForge();
      });
    });
  }

  flyFileToForge() {
    const cx = 25 * TILE_SIZE;
    const forgeY = 16 * TILE_SIZE;

    // Animate file flying to forge
    this.tweens.add({
      targets: [this.skillFile, this.fileTitle, this.fileContent],
      x: cx,
      y: forgeY,
      scaleX: 0.3,
      scaleY: 0.3,
      alpha: 0,
      duration: 1200,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.skillFile.destroy();
        this.fileTitle.destroy();
        this.fileContent.destroy();
        this.forgeAnimation();
      }
    });
  }

  forgeAnimation() {
    const cx = 25 * TILE_SIZE;
    const forgeY = 16 * TILE_SIZE;

    // Forge flash — big fire burst
    const burst = this.add.graphics().setDepth(55);
    burst.fillStyle(0xff8800, 0.8);
    burst.fillCircle(cx, forgeY, 80);
    this.tweens.add({
      targets: burst,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 800,
      onComplete: () => burst.destroy()
    });

    // Sparks
    for (let i = 0; i < 8; i++) {
      const spark = this.add.graphics().setDepth(56);
      spark.fillStyle(0xffcc00, 1);
      spark.fillCircle(0, 0, 3);
      spark.x = cx;
      spark.y = forgeY;
      const angle = (i / 8) * Math.PI * 2;
      this.tweens.add({
        targets: spark,
        x: cx + Math.cos(angle) * 100,
        y: forgeY + Math.sin(angle) * 80,
        alpha: 0,
        duration: 600,
        delay: 200,
        onComplete: () => spark.destroy()
      });
    }

    // After forge animation, gold coin emerges
    this.time.delayedCall(1200, () => {
      this.spawnGoldCoin();
    });
  }

  spawnGoldCoin() {
    const cx = 25 * TILE_SIZE;
    const forgeY = 16 * TILE_SIZE;

    // Gold coin rises from forge
    this.goldCoin = this.add.graphics().setDepth(50);
    this.goldCoin.fillStyle(0xeab308, 1);
    this.goldCoin.fillCircle(0, 0, 18);
    this.goldCoin.lineStyle(2, 0xfbbf24, 1);
    this.goldCoin.strokeCircle(0, 0, 18);
    // H symbol on coin
    this.goldCoin.fillStyle(0xfbbf24, 1);
    this.goldCoin.fillRect(-6, -10, 3, 20);
    this.goldCoin.fillRect(3, -10, 3, 20);
    this.goldCoin.fillRect(-6, -2, 12, 3);
    this.goldCoin.x = cx;
    this.goldCoin.y = forgeY;
    this.goldCoin.setScale(0.1);
    this.goldCoin.setAlpha(0);

    this.coinLabel = this.add.text(cx, forgeY - 30, 'Hedera Token\n0.004 HBAR', {
      fontFamily: 'monospace', fontSize: '10px', color: '#eab308',
      align: 'center', backgroundColor: '#000000cc', padding: { x: 4, y: 2 }
    }).setOrigin(0.5).setDepth(51).setAlpha(0);

    // Coin emerges animation
    this.tweens.add({
      targets: this.goldCoin,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      y: forgeY - 20,
      duration: 800,
      ease: 'Back.easeOut'
    });
    this.tweens.add({
      targets: this.coinLabel,
      alpha: 1,
      y: forgeY - 55,
      duration: 800,
      ease: 'Back.easeOut'
    });

    // Coin shimmer
    this.tweens.add({
      targets: this.goldCoin,
      angle: 10,
      duration: 500,
      yoyo: true,
      repeat: -1,
      delay: 800
    });

    this.time.delayedCall(2000, () => {
      // Open HashScan token page when minting completes
      window.open('https://hashscan.io/testnet/token/0.0.8327437', '_blank');
      this.dialogueBox.show(dialogues.house4_tokenized, () => {
        this.dialogueBox.show(dialogues.house4_pre_swap, () => {
          this.playSwapAnimation();
        });
      });
    });
  }

  playSwapAnimation() {
    this.player.lockMovement();
    const cx = 25 * TILE_SIZE;
    const swapY = 22 * TILE_SIZE;

    // Move agents closer to center for swap
    this.tweens.add({
      targets: this.mumbai,
      x: cx - 80,
      y: swapY,
      duration: 800,
      ease: 'Cubic.easeOut'
    });
    this.tweens.add({
      targets: this.claws,
      x: cx + 80,
      y: swapY,
      duration: 800,
      ease: 'Cubic.easeOut'
    });

    // Hide forge coin label
    if (this.coinLabel) this.coinLabel.destroy();

    this.time.delayedCall(1000, () => {
      // Create swap items
      // Skill file (from MumbaiLocal side)
      const fileIcon = this.add.graphics().setDepth(55);
      fileIcon.fillStyle(0xffffff, 0.9);
      fileIcon.fillRoundedRect(-12, -16, 24, 32, 3);
      fileIcon.lineStyle(1, 0x22c55e, 1);
      fileIcon.strokeRoundedRect(-12, -16, 24, 32, 3);
      fileIcon.x = cx - 80;
      fileIcon.y = swapY - 30;

      const fileLabel = this.add.text(cx - 80, swapY - 50, '.md', {
        fontFamily: 'monospace', fontSize: '9px', color: '#22c55e'
      }).setOrigin(0.5).setDepth(56);

      // Gold coin (move from forge to Claws side)
      this.tweens.add({
        targets: this.goldCoin,
        x: cx + 80,
        y: swapY - 30,
        duration: 600,
        ease: 'Cubic.easeOut'
      });

      // HBAR label under coin
      const hbarLabel = this.add.text(cx + 80, swapY - 50, '0.003 HBAR', {
        fontFamily: 'monospace', fontSize: '9px', color: '#3b82f6'
      }).setOrigin(0.5).setDepth(56);

      this.time.delayedCall(800, () => {
        // Swap animation — both items cross
        this.tweens.add({
          targets: [fileIcon, fileLabel],
          x: cx + 80,
          duration: 1500,
          ease: 'Cubic.easeInOut'
        });
        this.tweens.add({
          targets: [this.goldCoin, hbarLabel],
          x: cx - 80,
          duration: 1500,
          ease: 'Cubic.easeInOut'
        });

        // Flash at center when they cross
        this.time.delayedCall(750, () => {
          const flash = this.add.graphics().setDepth(60);
          flash.fillStyle(0xffffff, 0.7);
          flash.fillCircle(cx, swapY - 30, 30);
          this.tweens.add({
            targets: flash,
            alpha: 0,
            scaleX: 2,
            scaleY: 2,
            duration: 500,
            onComplete: () => flash.destroy()
          });

          // "ATOMIC SWAP" text
          const swapText = this.add.text(cx, swapY - 70, '⚡ ATOMIC SWAP ⚡', {
            fontFamily: 'monospace', fontSize: '14px', color: '#4ade80',
            fontStyle: 'bold', backgroundColor: '#000000cc', padding: { x: 8, y: 4 }
          }).setOrigin(0.5).setDepth(61);
          this.tweens.add({
            targets: swapText,
            y: swapY - 90,
            alpha: 0,
            duration: 2000,
            delay: 1000,
            onComplete: () => swapText.destroy()
          });
        });

        // After swap completes
        this.time.delayedCall(2200, () => {
          // Check marks
          this.add.text(cx - 80, swapY + 40, '✓ Token received', {
            fontFamily: 'monospace', fontSize: '10px', color: '#4ade80',
            backgroundColor: '#000000cc', padding: { x: 4, y: 2 }
          }).setOrigin(0.5).setDepth(50);
          this.add.text(cx + 80, swapY + 40, '✓ File received', {
            fontFamily: 'monospace', fontSize: '10px', color: '#4ade80',
            backgroundColor: '#000000cc', padding: { x: 4, y: 2 }
          }).setOrigin(0.5).setDepth(50);

          this.time.delayedCall(1500, () => {
            this.player.unlockMovement();
            this.dialogueBox.show(dialogues.house4_post_swap, () => {
              this.phase = 3;
              if (!gameState.isCompleted(4)) {
                gameState.completeHouse(4);
                this.showNotification('House 5: House of Burn unlocked! →');
              }
            });
          });
        });
      });
    });
  }
}
