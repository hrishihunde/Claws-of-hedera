import { InteriorBase } from './InteriorBase.js';
import { NPC } from '../entities/NPC.js';
import { NPC_COLORS, TILE_SIZE } from '../config.js';
import { dialogues } from '../data/dialogues.js';
import gameState from '../services/GameState.js';

export class House1Scene extends InteriorBase {
  constructor() {
    super('House1Scene', {
      label: 'Agent House',
      wallColor: 0x6b3a2a,
      floorColor: 0xc4a882,
      actNumber: 1
    });
  }

  createContent() {
    // OpenClaw — red lobster NPC (centered in room)
    this.openclaw = new NPC(this, 25 * TILE_SIZE, 14 * TILE_SIZE, 'OpenClaw 🦞', NPC_COLORS.openclaw, 28, 'lobster');

    this.dialogueStep = 0;

    // Any Space or E press inside the house triggers conversation
    this.input.keyboard.on('keydown-SPACE', () => this.tryInteract());
    this.input.keyboard.on('keydown-E', () => this.tryInteract());
  }

  tryInteract() {
    if (this.dialogueActive) return;
    this.advanceDialogue();
  }

  advanceDialogue() {
    const steps = [
      'house1_intro',
      'house1_problem1',
      'house1_problem2',
      'house1_problem3',
      'house1_solution',
    ];

    if (this.dialogueStep >= steps.length) return;

    const key = steps[this.dialogueStep];
    this.dialogueBox.show(dialogues[key], () => {
      this.dialogueStep++;
      if (this.dialogueStep >= steps.length) {
        if (!gameState.isCompleted(1)) {
          gameState.completeHouse(1);
          this.showNotification('Go to House 2: Claws of Hedera →');
        }
      }
    });
  }
}
