import Phaser from 'phaser';

const LINE_DELAY = 400;
const LINE_HEIGHT = 18;
const PADDING = 16;
const MAX_VISIBLE_LINES = 18;

export class TerminalOverlay {
  constructor(scene) {
    this.scene = scene;
    this.isActive = false;
    this.lines = [];
    this.currentLine = 0;
    this.lineTexts = [];
    this.onComplete = null;
    this.allRevealed = false;

    const cam = scene.cameras.main;
    const panelW = cam.width - 40;
    const panelH = cam.height * 0.65;

    // Background
    this.bg = scene.add.graphics()
      .setScrollFactor(0).setDepth(1100);
    this.bg.fillStyle(0x0a0a0a, 0.95);
    this.bg.fillRoundedRect(20, 20, panelW, panelH, 6);
    this.bg.lineStyle(1, 0x00ff00, 0.3);
    this.bg.strokeRoundedRect(20, 20, panelW, panelH, 6);

    // Title bar
    this.titleText = scene.add.text(32, 28, '> TERMINAL', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#00ff00'
    }).setScrollFactor(0).setDepth(1101);

    // Hint
    this.hintText = scene.add.text(cam.width - 32, 28, '[E] continue', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#666666'
    }).setScrollFactor(0).setDepth(1101).setOrigin(1, 0);

    // Cursor blink
    this.cursor = scene.add.text(32, 50, '█', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#00ff00'
    }).setScrollFactor(0).setDepth(1101);

    scene.tweens.add({
      targets: this.cursor,
      alpha: 0,
      duration: 500,
      yoyo: true,
      repeat: -1
    });

    // Content area start
    this.contentStartY = 50;
    this.panelW = panelW;

    this.hideAll();

    // Input
    scene.input.keyboard.on('keydown-E', () => this.handleInput());
    scene.input.keyboard.on('keydown-SPACE', () => this.handleInput());
  }

  show(lines, onComplete) {
    this.lines = lines;
    this.currentLine = 0;
    this.onComplete = onComplete || null;
    this.isActive = true;
    this.allRevealed = false;
    this.scene.dialogueActive = true;

    if (this.scene.player) {
      this.scene.player.lockMovement();
    }

    // Clear old lines
    this.lineTexts.forEach(t => t.destroy());
    this.lineTexts = [];

    this.showAll();
    this.revealNextLine();
  }

  revealNextLine() {
    if (this.currentLine >= this.lines.length) {
      this.allRevealed = true;
      this.hintText.setText('[E] close');
      this.cursor.setVisible(false);
      return;
    }

    const line = this.lines[this.currentLine];
    const text = typeof line === 'string' ? line : line.text;
    const color = (typeof line === 'object' && line.color) ? line.color : '#00ff00';
    const delay = (typeof line === 'object' && line.delay) ? line.delay : LINE_DELAY;

    // Scroll if too many lines
    const visibleIndex = this.currentLine;
    const scrollOffset = Math.max(0, visibleIndex - MAX_VISIBLE_LINES + 1);

    // Reposition existing lines
    this.lineTexts.forEach((t, i) => {
      const yPos = this.contentStartY + (i - scrollOffset) * LINE_HEIGHT;
      t.setY(yPos);
      t.setVisible(i >= scrollOffset);
    });

    const y = this.contentStartY + (visibleIndex - scrollOffset) * LINE_HEIGHT;
    const t = this.scene.add.text(32, y, text, {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: color,
      wordWrap: { width: this.panelW - PADDING * 2 }
    }).setScrollFactor(0).setDepth(1101).setAlpha(0);

    this.lineTexts.push(t);

    // Fade in effect
    this.scene.tweens.add({
      targets: t,
      alpha: 1,
      duration: 150
    });

    // Position cursor after this line
    this.cursor.setPosition(32 + t.width + 4, y);
    this.cursor.setVisible(true);

    this.currentLine++;

    // Schedule next line
    this.lineTimer = this.scene.time.delayedCall(delay, () => {
      this.revealNextLine();
    });
  }

  handleInput() {
    if (!this.isActive) return;

    if (!this.allRevealed) {
      // Skip to end — reveal all remaining lines instantly
      if (this.lineTimer) this.lineTimer.destroy();
      while (this.currentLine < this.lines.length) {
        const line = this.lines[this.currentLine];
        const text = typeof line === 'string' ? line : line.text;
        const color = (typeof line === 'object' && line.color) ? line.color : '#00ff00';
        const scrollOffset = Math.max(0, this.currentLine - MAX_VISIBLE_LINES + 1);

        this.lineTexts.forEach((t, i) => {
          const yPos = this.contentStartY + (i - scrollOffset) * LINE_HEIGHT;
          t.setY(yPos);
          t.setVisible(i >= scrollOffset);
        });

        const y = this.contentStartY + (this.currentLine - scrollOffset) * LINE_HEIGHT;
        const t = this.scene.add.text(32, y, text, {
          fontFamily: 'monospace',
          fontSize: '11px',
          color: color,
          wordWrap: { width: this.panelW - PADDING * 2 }
        }).setScrollFactor(0).setDepth(1101);
        this.lineTexts.push(t);
        this.currentLine++;
      }
      this.allRevealed = true;
      this.hintText.setText('[E] close');
      this.cursor.setVisible(false);
      return;
    }

    this.close();
  }

  close() {
    this.hideAll();
    this.lineTexts.forEach(t => t.destroy());
    this.lineTexts = [];
    this.isActive = false;
    this.scene.dialogueActive = false;
    if (this.lineTimer) this.lineTimer.destroy();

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
    this.lineTexts.forEach(t => t.destroy());
    this.lineTexts = [];
    this.isActive = false;
    if (this.lineTimer) this.lineTimer.destroy();
    this.onComplete = null;
  }

  showAll() {
    this.bg.setVisible(true);
    this.titleText.setVisible(true);
    this.hintText.setVisible(true);
    this.cursor.setVisible(true);
  }

  hideAll() {
    this.bg.setVisible(false);
    this.titleText.setVisible(false);
    this.hintText.setVisible(false);
    this.cursor.setVisible(false);
  }

  destroy() {
    if (this.lineTimer) this.lineTimer.destroy();
    this.bg.destroy();
    this.titleText.destroy();
    this.hintText.destroy();
    this.cursor.destroy();
    this.lineTexts.forEach(t => t.destroy());
  }
}
