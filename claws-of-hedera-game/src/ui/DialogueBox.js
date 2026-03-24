import Phaser from 'phaser';

const BOX_HEIGHT = 140;
const BOX_PADDING = 16;
const CHAR_DELAY = 25; // ms per character
const SPEAKER_SIZE = '14px';
const TEXT_SIZE = '13px';

export class DialogueBox {
  constructor(scene) {
    this.scene = scene;
    this.isActive = false;
    this.dialogueQueue = [];
    this.currentIndex = 0;
    this.isTyping = false;
    this.fullText = '';
    this.displayedText = '';
    this.charIndex = 0;
    this.onComplete = null;
    this.choiceIndex = 0;
    this.choices = null;
    this.choiceTexts = [];
    this.choiceMode = false;

    const cam = scene.cameras.main;
    const boxY = cam.height - BOX_HEIGHT - 10;
    const boxW = cam.width - 20;

    // Background box
    this.bg = scene.add.graphics()
      .setScrollFactor(0).setDepth(1000);
    this.bg.fillStyle(0x000000, 0.88);
    this.bg.fillRoundedRect(10, boxY, boxW, BOX_HEIGHT, 8);
    this.bg.lineStyle(2, 0x4ade80, 0.6);
    this.bg.strokeRoundedRect(10, boxY, boxW, BOX_HEIGHT, 8);

    // Speaker name
    this.speakerText = scene.add.text(10 + BOX_PADDING, boxY + 10, '', {
      fontFamily: 'monospace',
      fontSize: SPEAKER_SIZE,
      color: '#4ade80',
      fontStyle: 'bold'
    }).setScrollFactor(0).setDepth(1001);

    // Dialogue text
    this.dialogueText = scene.add.text(10 + BOX_PADDING, boxY + 32, '', {
      fontFamily: 'monospace',
      fontSize: TEXT_SIZE,
      color: '#e2e8f0',
      wordWrap: { width: boxW - BOX_PADDING * 2 },
      lineSpacing: 4
    }).setScrollFactor(0).setDepth(1001);

    // Continue indicator
    this.continueIcon = scene.add.text(boxW - 10, boxY + BOX_HEIGHT - 20, '▼', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#fbbf24'
    }).setScrollFactor(0).setDepth(1001).setOrigin(0.5);

    scene.tweens.add({
      targets: this.continueIcon,
      alpha: 0.3,
      duration: 500,
      yoyo: true,
      repeat: -1
    });

    this.hideAll();

    // Input
    this.interactKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.spaceKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.upKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    this.downKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);

    scene.input.keyboard.on('keydown-E', () => this.handleInput());
    scene.input.keyboard.on('keydown-SPACE', () => this.handleInput());
    scene.input.keyboard.on('keydown-UP', () => this.handleChoiceNav(-1));
    scene.input.keyboard.on('keydown-DOWN', () => this.handleChoiceNav(1));
  }

  show(dialogueArray, onComplete) {
    this.dialogueQueue = dialogueArray;
    this.currentIndex = 0;
    this.onComplete = onComplete || null;
    this.isActive = true;
    this.scene.dialogueActive = true;

    if (this.scene.player) {
      this.scene.player.lockMovement();
    }

    this.showCurrent();
  }

  showCurrent() {
    const entry = this.dialogueQueue[this.currentIndex];
    if (!entry) return this.close();

    this.showAll();
    this.choices = entry.choices || null;
    this.choiceMode = false;
    this.choiceIndex = 0;

    // Speaker
    const color = entry.color ? Phaser.Display.Color.IntegerToColor(entry.color).rgba : '#4ade80';
    this.speakerText.setText(entry.speaker || '');
    this.speakerText.setColor(typeof entry.color === 'number' ?
      '#' + entry.color.toString(16).padStart(6, '0') : (entry.color || '#4ade80'));

    // Start typewriter
    this.fullText = entry.text;
    this.displayedText = '';
    this.charIndex = 0;
    this.isTyping = true;
    this.dialogueText.setText('');
    this.continueIcon.setVisible(false);

    // Clear old choices
    this.choiceTexts.forEach(t => t.destroy());
    this.choiceTexts = [];

    if (this.typeTimer) this.typeTimer.destroy();
    this.typeTimer = this.scene.time.addEvent({
      delay: CHAR_DELAY,
      repeat: this.fullText.length - 1,
      callback: () => {
        this.displayedText += this.fullText[this.charIndex];
        this.charIndex++;
        this.dialogueText.setText(this.displayedText);
        if (this.charIndex >= this.fullText.length) {
          this.isTyping = false;
          this.onTypeComplete();
        }
      }
    });
  }

  onTypeComplete() {
    if (this.choices && this.choices.length > 0) {
      this.showChoices();
    } else {
      this.continueIcon.setVisible(true);
    }
  }

  showChoices() {
    this.choiceMode = true;
    this.choiceIndex = 0;
    const cam = this.scene.cameras.main;
    const startY = cam.height - BOX_HEIGHT + 70;

    this.choices.forEach((choice, i) => {
      const prefix = i === 0 ? '► ' : '  ';
      const t = this.scene.add.text(30 + BOX_PADDING, startY + i * 22, prefix + choice.text, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: i === 0 ? '#fbbf24' : '#94a3b8'
      }).setScrollFactor(0).setDepth(1001);
      this.choiceTexts.push(t);
    });
  }

  handleChoiceNav(dir) {
    if (!this.choiceMode || !this.choices) return;
    this.choiceIndex = Phaser.Math.Clamp(this.choiceIndex + dir, 0, this.choices.length - 1);
    this.choiceTexts.forEach((t, i) => {
      const prefix = i === this.choiceIndex ? '► ' : '  ';
      t.setText(prefix + this.choices[i].text);
      t.setColor(i === this.choiceIndex ? '#fbbf24' : '#94a3b8');
    });
  }

  handleInput() {
    if (!this.isActive) return;

    if (this.isTyping) {
      // Complete current text instantly
      if (this.typeTimer) this.typeTimer.destroy();
      this.displayedText = this.fullText;
      this.dialogueText.setText(this.displayedText);
      this.charIndex = this.fullText.length;
      this.isTyping = false;
      this.onTypeComplete();
      return;
    }

    if (this.choiceMode && this.choices) {
      const chosen = this.choices[this.choiceIndex];
      this.choiceTexts.forEach(t => t.destroy());
      this.choiceTexts = [];
      this.choiceMode = false;
      if (chosen.callback) chosen.callback();
      this.currentIndex++;
      if (this.currentIndex < this.dialogueQueue.length) {
        this.showCurrent();
      } else {
        this.close();
      }
      return;
    }

    // Advance to next page
    this.currentIndex++;
    if (this.currentIndex < this.dialogueQueue.length) {
      this.showCurrent();
    } else {
      this.close();
    }
  }

  close() {
    this.hideAll();
    this.isActive = false;
    this.scene.dialogueActive = false;
    this.choiceTexts.forEach(t => t.destroy());
    this.choiceTexts = [];
    if (this.typeTimer) this.typeTimer.destroy();

    if (this.scene.player) {
      this.scene.player.unlockMovement();
    }

    if (this.onComplete) {
      const cb = this.onComplete;
      this.onComplete = null;
      cb();
    }
  }

  forceClose() {
    this.hideAll();
    this.isActive = false;
    this.isTyping = false;
    this.choiceTexts.forEach(t => t.destroy());
    this.choiceTexts = [];
    if (this.typeTimer) this.typeTimer.destroy();
    this.onComplete = null;
  }

  showAll() {
    this.bg.setVisible(true);
    this.speakerText.setVisible(true);
    this.dialogueText.setVisible(true);
  }

  hideAll() {
    this.bg.setVisible(false);
    this.speakerText.setVisible(false);
    this.dialogueText.setVisible(false);
    this.continueIcon.setVisible(false);
  }

  destroy() {
    if (this.typeTimer) this.typeTimer.destroy();
    this.bg.destroy();
    this.speakerText.destroy();
    this.dialogueText.destroy();
    this.continueIcon.destroy();
    this.choiceTexts.forEach(t => t.destroy());
  }
}
