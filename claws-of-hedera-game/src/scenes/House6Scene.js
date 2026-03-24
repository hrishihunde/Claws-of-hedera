import { InteriorBase } from './InteriorBase.js';
import { Follower } from '../entities/Follower.js';
import { TILE_SIZE } from '../config.js';
import { dialogues } from '../data/dialogues.js';
import gameState from '../services/GameState.js';

const MIRRORS = [
  { x: 8,  label: 'Requests',  color: 0x3b82f6, url: 'https://hashscan.io/testnet/topic/0.0.8331158', dialogue: 'house6_mirror_requests' },
  { x: 19, label: 'Bids',      color: 0x8b5cf6, url: 'https://hashscan.io/testnet/topic/0.0.8331159', dialogue: 'house6_mirror_bids' },
  { x: 30, label: 'Payments',  color: 0xeab308, url: 'https://hashscan.io/testnet/topic/0.0.8331160', dialogue: 'house6_mirror_payments' },
  { x: 41, label: 'Delivery',  color: 0x22c55e, url: 'https://hashscan.io/testnet/topic/0.0.8331161', dialogue: 'house6_mirror_delivery' },
];

export class House6Scene extends InteriorBase {
  constructor() {
    super('House6Scene', {
      label: 'House of Mirrors',
      wallColor: 0x1a1a35,
      floorColor: 0x252540,
      actNumber: 6
    });
  }

  createContent() {
    this.mirrorIndex = 0;
    this.phase = 0;
    this.mirrorObjects = [];

    // Create 4 interactive mirrors
    MIRRORS.forEach((m, i) => {
      const mx = m.x * TILE_SIZE;
      const my = 10 * TILE_SIZE;
      const mw = 8 * TILE_SIZE;
      const mh = 12 * TILE_SIZE;

      // Mirror frame (gold)
      const frame = this.add.graphics().setDepth(5);
      frame.fillStyle(0xc4a030, 1);
      frame.fillRoundedRect(mx - 4, my - 4, mw + 8, mh + 8, 4);
      frame.fillStyle(0x8a7020, 1);
      frame.fillRoundedRect(mx, my, mw, mh, 2);

      // Mirror surface
      const surface = this.add.graphics().setDepth(6);
      surface.fillStyle(m.color, 0.15);
      surface.fillRect(mx + 2, my + 2, mw - 4, mh - 4);

      // Mirror glow (animated)
      const glow = this.add.graphics().setDepth(4);
      glow.lineStyle(2, m.color, 0.4);
      glow.strokeRoundedRect(mx - 8, my - 8, mw + 16, mh + 16, 6);
      this.tweens.add({
        targets: glow,
        alpha: 0.15,
        duration: 1200 + i * 200,
        yoyo: true,
        repeat: -1
      });

      // Mirror label
      this.add.text(mx + mw / 2, my + mh + 16, m.label, {
        fontFamily: 'monospace', fontSize: '12px', color: '#' + m.color.toString(16).padStart(6, '0'),
        backgroundColor: '#000000cc', padding: { x: 6, y: 3 }
      }).setOrigin(0.5).setDepth(10);

      // "Mirror Node" subtitle
      this.add.text(mx + mw / 2, my + mh + 34, 'Mirror Node', {
        fontFamily: 'monospace', fontSize: '9px', color: '#94a3b8'
      }).setOrigin(0.5).setDepth(10);

      // Number indicator
      this.add.text(mx + mw / 2, my - 16, `${i + 1}`, {
        fontFamily: 'monospace', fontSize: '14px', color: '#fbbf24',
        fontStyle: 'bold'
      }).setOrigin(0.5).setDepth(10);

      // Interact prompt
      const prompt = this.add.text(mx + mw / 2, my + mh / 2, '[ Press Space ]', {
        fontFamily: 'monospace', fontSize: '11px', color: '#fbbf24',
        backgroundColor: '#000000cc', padding: { x: 6, y: 3 }
      }).setOrigin(0.5).setDepth(15).setVisible(false);

      this.tweens.add({
        targets: prompt,
        alpha: 0.3,
        duration: 600,
        yoyo: true,
        repeat: -1
      });

      // Checkmark
      const check = this.add.text(mx + mw / 2, my + mh / 2 - 20, '✓', {
        fontFamily: 'monospace', fontSize: '24px', color: '#4ade80'
      }).setOrigin(0.5).setDepth(15).setVisible(false);

      this.mirrorObjects.push({ prompt, check, surface, glow, frame, data: m, mx, my, mw, mh });
    });

    // Input
    this.input.keyboard.on('keydown-SPACE', () => this.tryInteract());
    this.input.keyboard.on('keydown-E', () => this.tryInteract());

    // Auto-start intro after delay
    this.time.delayedCall(1000, () => {
      if (this.phase === 0) {
        this.phase = 1;
        this.dialogueBox.show(dialogues.house6_intro, () => {
          this.activateNextMirror();
        });
      }
    });
  }

  activateNextMirror() {
    if (this.mirrorIndex >= MIRRORS.length) {
      this.phase = 2;
      this.dialogueBox.show(dialogues.house6_finale, () => {
        if (!gameState.isCompleted(6)) {
          gameState.completeHouse(6);
        }
        this.showEndScreen();
      });
      return;
    }

    const obj = this.mirrorObjects[this.mirrorIndex];
    obj.prompt.setVisible(true);

    obj.glow.clear();
    obj.glow.lineStyle(3, obj.data.color, 0.8);
    obj.glow.strokeRoundedRect(obj.mx - 8, obj.my - 8, obj.mw + 16, obj.mh + 16, 6);
    this.tweens.add({
      targets: obj.glow,
      alpha: 0.3,
      duration: 600,
      yoyo: true,
      repeat: -1
    });
  }

  tryInteract() {
    if (this.dialogueActive) return;
    if (this.phase !== 1) return;
    if (this.mirrorIndex >= MIRRORS.length) return;

    const obj = this.mirrorObjects[this.mirrorIndex];
    const mirror = obj.data;

    obj.prompt.setVisible(false);
    obj.check.setVisible(true);

    obj.surface.clear();
    obj.surface.fillStyle(mirror.color, 0.35);
    obj.surface.fillRect(obj.mx + 2, obj.my + 2, obj.mw - 4, obj.mh - 4);

    obj.glow.clear();
    obj.glow.lineStyle(2, mirror.color, 0.6);
    obj.glow.strokeRoundedRect(obj.mx - 8, obj.my - 8, obj.mw + 16, obj.mh + 16, 6);

    window.open(mirror.url, '_blank');

    const dialogueKey = mirror.dialogue;
    this.time.delayedCall(300, () => {
      this.dialogueBox.show(dialogues[dialogueKey], () => {
        this.mirrorIndex++;
        this.activateNextMirror();
      });
    });
  }

  showEndScreen() {
    this.player.lockMovement();
    const cam = this.cameras.main;

    const overlay = this.add.graphics().setScrollFactor(0).setDepth(3000);
    overlay.fillStyle(0x000000, 0);
    overlay.fillRect(0, 0, cam.width, cam.height);

    this.tweens.add({
      targets: overlay,
      alpha: 0.85,
      duration: 1000,
      onUpdate: (tween) => {
        overlay.clear();
        overlay.fillStyle(0x000000, tween.getValue());
        overlay.fillRect(0, 0, cam.width, cam.height);
      }
    });

    this.time.delayedCall(1200, () => {
      this.add.text(cam.width / 2, cam.height * 0.18, 'DEMO COMPLETE', {
        fontFamily: 'monospace', fontSize: '28px', color: '#4ade80',
        fontStyle: 'bold'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(3001);

      this.add.text(cam.width / 2, cam.height * 0.30, 'Claws of Hedera', {
        fontFamily: 'monospace', fontSize: '20px', color: '#fbbf24'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(3001);

      this.add.text(cam.width / 2, cam.height * 0.40, 'The Agentic Skill Marketplace — Built on Hedera', {
        fontFamily: 'monospace', fontSize: '11px', color: '#94a3b8',
        align: 'center'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(3001);

      this.add.text(cam.width / 2, cam.height * 0.55, [
        '🏠 Discover → House of Claws Marketplace',
        '🪞 Trust    → On-chain Reputation via Mirror Nodes',
        '⚡ Pay      → Atomic HBAR Micropayments via HTS',
        '🔥 Burn     → Token Burns = Verified Reputation',
        '🔗 Verify   → Every step recorded on Hedera Consensus'
      ].join('\n'), {
        fontFamily: 'monospace', fontSize: '10px', color: '#e2e8f0',
        align: 'left', lineSpacing: 8
      }).setOrigin(0.5).setScrollFactor(0).setDepth(3001);

      this.add.text(cam.width / 2, cam.height * 0.78, 'Hedera Hello Future Apex Hackathon 2026', {
        fontFamily: 'monospace', fontSize: '10px', color: '#64748b'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(3001);

      const restart = this.add.text(cam.width / 2, cam.height * 0.88, '[ Press ENTER to restart ]', {
        fontFamily: 'monospace', fontSize: '12px', color: '#fbbf24'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(3001);

      this.tweens.add({
        targets: restart,
        alpha: 0.3,
        duration: 800,
        yoyo: true,
        repeat: -1
      });

      this.input.keyboard.on('keydown-ENTER', () => {
        gameState.reset();
        this.scene.start('TitleScene');
      });
    });
  }
}
