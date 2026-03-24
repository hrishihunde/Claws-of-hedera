import { InteriorBase } from './InteriorBase.js';
import { TILE_SIZE } from '../config.js';
import { dialogues } from '../data/dialogues.js';
import { terminalScripts } from '../data/terminalScripts.js';
import gameState from '../services/GameState.js';

export class House2Scene extends InteriorBase {
  constructor() {
    super('House2Scene', {
      label: 'Claws of Hedera',
      wallColor: 0x2a3a5c,
      floorColor: 0x9aabb8,
      actNumber: 2
    });
  }

  createContent() {
    // Terminal visual on back wall (centered)
    const termGfx = this.add.graphics();
    termGfx.fillStyle(0x1a1a2e, 1);
    termGfx.fillRect(18 * TILE_SIZE, 6 * TILE_SIZE, 8 * TILE_SIZE, 6 * TILE_SIZE);
    termGfx.lineStyle(2, 0x00ff00, 0.6);
    termGfx.strokeRect(18 * TILE_SIZE, 6 * TILE_SIZE, 8 * TILE_SIZE, 6 * TILE_SIZE);

    this.add.text(22 * TILE_SIZE, 8 * TILE_SIZE, '> _', {
      fontFamily: 'monospace', fontSize: '16px', color: '#00ff00'
    }).setOrigin(0.5).setDepth(5);

    this.add.text(22 * TILE_SIZE, 13 * TILE_SIZE, 'OpenClaw CLI', {
      fontFamily: 'monospace', fontSize: '14px', color: '#94a3b8'
    }).setOrigin(0.5).setDepth(5);

    // CLI note (right side of room)
    this.add.text(36 * TILE_SIZE, 10 * TILE_SIZE, '📋 Note:\nThis runs in the\nOpenClaw CLI.\nSee our GitHub\nfor instructions.', {
      fontFamily: 'monospace', fontSize: '12px', color: '#94a3b8',
      backgroundColor: '#1a1a2e99', padding: { x: 6, y: 6 },
      lineSpacing: 4
    }).setOrigin(0.5).setDepth(5);

    this.phase = 0;

    this.input.keyboard.on('keydown-SPACE', () => this.tryInteract());
    this.input.keyboard.on('keydown-E', () => this.tryInteract());
  }

  tryInteract() {
    if (this.dialogueActive) return;

    if (this.phase === 0) {
      this.phase = 1;
      this.dialogueBox.show(dialogues.house2_intro, () => {
        this.terminal.show(terminalScripts.house2_init, () => {
          this.phase = 2;
          if (this.follower) {
            this.follower.transform(this, () => {
              this.dialogueBox.show(dialogues.house2_post_terminal, () => {
                this.completeHouse();
              });
            });
          } else {
            this.dialogueBox.show(dialogues.house2_post_terminal, () => {
              this.completeHouse();
            });
          }
        });
      });
    }
  }

  completeHouse() {
    if (!gameState.isCompleted(2)) {
      gameState.completeHouse(2);
      this.showNotification('House 3: House of Claws unlocked! →');
    }
  }
}
