import { InteriorBase } from './InteriorBase.js';
import { Follower } from '../entities/Follower.js';
import { TILE_SIZE } from '../config.js';
import { dialogues } from '../data/dialogues.js';
import gameState from '../services/GameState.js';

export class House5Scene extends InteriorBase {
  constructor() {
    super('House5Scene', {
      label: 'House of Burn',
      wallColor: 0x2a1a0a,
      floorColor: 0x3d2b1a,
      actNumber: 5
    });
  }

  createContent() {
    const cx = 25 * TILE_SIZE;
    const fireY = 16 * TILE_SIZE;

    // Reuse followers from InteriorBase, position them
    if (this.follower) {
      this.follower.x = cx - 60;
      this.follower.y = 22 * TILE_SIZE;
      this.claws = this.follower;
    } else {
      this.claws = new Follower(this, cx - 60, 22 * TILE_SIZE, 0x2563EB, 'Claws of Hedera 🦞');
      this.claws.setScale(3);
    }
    if (this.follower2) {
      this.follower2.x = cx + 60;
      this.follower2.y = 22 * TILE_SIZE;
      this.mumbai = this.follower2;
    } else {
      this.mumbai = new Follower(this, cx + 60, 22 * TILE_SIZE, 0x22c55e, 'MumbaiLocal 🦞');
      this.mumbai.setScale(3);
    }
    this.followersFollow = false;

    // Fire pit base (stone circle)
    const pit = this.add.graphics().setDepth(5);
    pit.fillStyle(0x555555, 1);
    pit.fillCircle(cx, fireY, 40);
    pit.fillStyle(0x444444, 1);
    pit.fillCircle(cx, fireY, 32);
    pit.fillStyle(0x222222, 1);
    pit.fillCircle(cx, fireY, 24);
    // Stone rim details
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const sx = cx + Math.cos(angle) * 36;
      const sy = fireY + Math.sin(angle) * 36;
      pit.fillStyle(0x666666, 1);
      pit.fillCircle(sx, sy, 6);
      pit.fillStyle(0x777777, 1);
      pit.fillCircle(sx - 1, sy - 1, 3);
    }

    // Fire label
    this.add.text(cx, fireY + 55, 'Burn Pit', {
      fontFamily: 'monospace', fontSize: '12px', color: '#ef4444',
      backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(10);

    // Reputation display (will update during animation)
    this.repText = this.add.text(cx + 60, 22 * TILE_SIZE - 40, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#4ade80',
      backgroundColor: '#000000cc', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(50).setVisible(false);

    // Gold coin (token to be burned) — starts invisible
    this.tokenCoin = this.add.graphics().setDepth(50);
    this.tokenCoin.fillStyle(0xeab308, 1);
    this.tokenCoin.fillCircle(0, 0, 14);
    this.tokenCoin.lineStyle(2, 0xfbbf24, 1);
    this.tokenCoin.strokeCircle(0, 0, 14);
    this.tokenCoin.fillStyle(0xfbbf24, 1);
    this.tokenCoin.fillRect(-5, -8, 2, 16);
    this.tokenCoin.fillRect(3, -8, 2, 16);
    this.tokenCoin.fillRect(-5, -1, 10, 2);
    this.tokenCoin.x = cx - 60;
    this.tokenCoin.y = 20 * TILE_SIZE;
    this.tokenCoin.setVisible(false);

    // Store fire position for animations
    this.fireX = cx;
    this.fireY = fireY;
    this.phase = 0;

    // Auto-start
    this.time.delayedCall(1000, () => this.startSequence());
  }

  startSequence() {
    if (this.phase !== 0) return;
    this.phase = 1;

    // Step 1: Intro dialogue
    this.dialogueBox.show(dialogues.house5_intro, () => {
      this.showToken();
    });
  }

  showToken() {
    // Claws holds up the token
    this.tokenCoin.setVisible(true);
    this.tokenCoin.setScale(0.1);
    this.tokenCoin.setAlpha(0);

    this.tweens.add({
      targets: this.tokenCoin,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 600,
      ease: 'Back.easeOut',
      onComplete: () => {
        // Shimmer
        this.tweens.add({
          targets: this.tokenCoin,
          angle: 10,
          duration: 400,
          yoyo: true,
          repeat: 2
        });

        this.time.delayedCall(1500, () => {
          this.dialogueBox.show(dialogues.house5_pre_burn, () => {
            this.burnAnimation();
          });
        });
      }
    });
  }

  burnAnimation() {
    const cx = this.fireX;
    const fireY = this.fireY;

    // Fly token to fire pit
    this.tweens.add({
      targets: this.tokenCoin,
      x: cx,
      y: fireY - 10,
      scaleX: 0.6,
      scaleY: 0.6,
      duration: 1000,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        // Token hits fire — big burn burst
        this.tokenCoin.setVisible(false);

        // Fire burst effect
        const colors = [0xff4400, 0xff6600, 0xff8800, 0xffaa00, 0xffcc00];
        for (let i = 0; i < 12; i++) {
          const ember = this.add.graphics().setDepth(55);
          const col = colors[i % colors.length];
          ember.fillStyle(col, 1);
          ember.fillCircle(0, 0, Phaser.Math.Between(2, 5));
          ember.x = cx;
          ember.y = fireY;
          const angle = (i / 12) * Math.PI * 2;
          const dist = Phaser.Math.Between(40, 90);
          this.tweens.add({
            targets: ember,
            x: cx + Math.cos(angle) * dist,
            y: fireY + Math.sin(angle) * dist - 30,
            alpha: 0,
            scaleX: 0.3,
            scaleY: 0.3,
            duration: Phaser.Math.Between(600, 1000),
            onComplete: () => ember.destroy()
          });
        }

        // Main fire column
        const fireColumn = this.add.graphics().setDepth(54);
        fireColumn.fillStyle(0xff4400, 0.8);
        fireColumn.fillEllipse(cx, fireY - 20, 50, 80);
        fireColumn.fillStyle(0xff8800, 0.6);
        fireColumn.fillEllipse(cx, fireY - 30, 35, 60);
        fireColumn.fillStyle(0xffcc00, 0.4);
        fireColumn.fillEllipse(cx, fireY - 35, 20, 40);

        this.tweens.add({
          targets: fireColumn,
          scaleY: 1.5,
          alpha: 0,
          y: fireY - 40,
          duration: 1200,
          onComplete: () => fireColumn.destroy()
        });

        // Persistent animated fire (smaller, ongoing)
        this.createFireAnimation(cx, fireY);

        // "BURNED" text
        const burnText = this.add.text(cx, fireY - 70, '🔥 TOKEN BURNED 🔥', {
          fontFamily: 'monospace', fontSize: '14px', color: '#ff6600',
          fontStyle: 'bold', backgroundColor: '#000000cc', padding: { x: 8, y: 4 }
        }).setOrigin(0.5).setDepth(60);

        this.tweens.add({
          targets: burnText,
          y: fireY - 90,
          alpha: 0,
          duration: 2500,
          delay: 1000,
          onComplete: () => burnText.destroy()
        });

        // Open burn transaction on HashScan
        window.open('https://hashscan.io/testnet/transaction/1774176957.920272000', '_blank');

        // After burn, show reputation gain
        this.time.delayedCall(2000, () => {
          this.dialogueBox.show(dialogues.house5_post_burn, () => {
            this.reputationPowerUp();
          });
        });
      }
    });
  }

  createFireAnimation(cx, fy) {
    // Ongoing fire flicker on the pit
    const fire = this.add.graphics().setDepth(53);
    const drawFire = () => {
      fire.clear();
      fire.fillStyle(0xff4400, 0.6);
      fire.fillEllipse(cx, fy - 10, 30 + Math.random() * 10, 40 + Math.random() * 15);
      fire.fillStyle(0xff8800, 0.5);
      fire.fillEllipse(cx, fy - 15, 20 + Math.random() * 8, 30 + Math.random() * 10);
      fire.fillStyle(0xffcc00, 0.4);
      fire.fillEllipse(cx, fy - 18, 10 + Math.random() * 5, 18 + Math.random() * 8);
    };
    drawFire();
    this.time.addEvent({
      delay: 150,
      repeat: -1,
      callback: drawFire
    });
  }

  reputationPowerUp() {
    const cx = this.fireX;

    // MumbaiLocal power-up animation
    // Flash green
    const flash = this.add.graphics().setDepth(58);
    flash.fillStyle(0x22c55e, 0.5);
    flash.fillCircle(this.mumbai.x, this.mumbai.y, 50);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 800,
      onComplete: () => flash.destroy()
    });

    // Scale up MumbaiLocal briefly
    this.tweens.add({
      targets: this.mumbai,
      scaleX: 4,
      scaleY: 4,
      duration: 300,
      yoyo: true,
      ease: 'Back.easeOut'
    });

    // Show +1 reputation floating up
    const plusOne = this.add.text(this.mumbai.x, this.mumbai.y - 30, '+1 REP', {
      fontFamily: 'monospace', fontSize: '16px', color: '#4ade80',
      fontStyle: 'bold', backgroundColor: '#000000cc', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(60);

    this.tweens.add({
      targets: plusOne,
      y: this.mumbai.y - 80,
      alpha: 0,
      duration: 1500,
      delay: 500,
      onComplete: () => plusOne.destroy()
    });

    // Show reputation score
    this.repText.setText('Reputation: 4.8 → 4.9');
    this.repText.setVisible(true);
    this.repText.setAlpha(0);
    this.tweens.add({
      targets: this.repText,
      alpha: 1,
      duration: 500,
      delay: 300
    });

    // Green particles around MumbaiLocal
    for (let i = 0; i < 8; i++) {
      const p = this.add.graphics().setDepth(57);
      p.fillStyle(0x4ade80, 1);
      p.fillCircle(0, 0, 3);
      p.x = this.mumbai.x;
      p.y = this.mumbai.y;
      const angle = (i / 8) * Math.PI * 2;
      this.tweens.add({
        targets: p,
        x: this.mumbai.x + Math.cos(angle) * 60,
        y: this.mumbai.y + Math.sin(angle) * 50,
        alpha: 0,
        duration: 700,
        delay: 200,
        onComplete: () => p.destroy()
      });
    }

    // Final dialogue
    this.time.delayedCall(2500, () => {
      this.dialogueBox.show(dialogues.house5_finale, () => {
        this.phase = 2;
        if (!gameState.isCompleted(5)) {
          gameState.completeHouse(5);
          this.showNotification('House 6: House of Mirrors unlocked! →');
        }
      });
    });
  }
}
