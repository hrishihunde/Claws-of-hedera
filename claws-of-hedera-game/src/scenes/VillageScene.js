import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { NPC } from '../entities/NPC.js';
import { Follower } from '../entities/Follower.js';
import { DialogueBox } from '../ui/DialogueBox.js';
import { TILE_SIZE, MAP_WIDTH, MAP_HEIGHT, BUILDINGS, DOOR_OFFSET, NPC_COLORS } from '../config.js';
import { dialogues } from '../data/dialogues.js';
import gameState from '../services/GameState.js';

const GRASS = 0;
const PATH = 1;
const WATER = 2;
const BUILDING = 3;
const DOOR = 4;
const BRIDGE = 5;
const FLOWER = 6;
const DARK_GRASS = 7;
const FOREST = 8;

export class VillageScene extends Phaser.Scene {
  constructor() {
    super('VillageScene');
  }

  init(data) {
    this.spawnX = data.spawnX || null;
    this.spawnY = data.spawnY || null;
  }

  create() {
    this.dialogueActive = false;
    const worldW = MAP_WIDTH * TILE_SIZE;
    const worldH = MAP_HEIGHT * TILE_SIZE;

    this.mapData = this.generateMap();
    this.drawMap();
    this.addDecorations();

    // Collision groups
    this.wallGroup = this.physics.add.staticGroup();
    this.doorZones = this.physics.add.staticGroup();
    this.createCollisionBodies();

    // Player — spawn closer to houses
    const px = this.spawnX || (MAP_WIDTH / 2) * TILE_SIZE;
    const py = this.spawnY || (MAP_HEIGHT - 7) * TILE_SIZE;
    this.player = new Player(this, px, py);

    this.physics.add.collider(this.player, this.wallGroup);
    this.physics.add.overlap(this.player, this.doorZones, this.handleDoorOverlap, null, this);

    // Camera
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.physics.world.setBounds(0, 0, worldW, worldH);
    this.player.setCollideWorldBounds(true);

    this.cameras.main.fadeIn(500);

    this.addBuildingLabels();
    this.addDoorIndicators();

    // UI
    this.dialogueBox = new DialogueBox(this);

    // Zone indicator
    this.zoneText = this.add.text(16, 16, 'Hedera Village', {
      fontFamily: 'monospace', fontSize: '12px', color: '#4ade80',
      backgroundColor: '#1a1a2ecc', padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(100);

    // Progress indicator
    const completed = Object.values(gameState.housesCompleted).filter(v => v).length;
    this.progressText = this.add.text(this.cameras.main.width - 16, 16,
      `Progress: ${completed}/6`, {
      fontFamily: 'monospace', fontSize: '10px', color: '#fbbf24',
      backgroundColor: '#1a1a2ecc', padding: { x: 6, y: 3 }
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    // Controls hint
    this.add.text(this.cameras.main.width / 2, 4, 'WASD: Move  |  E/Space: Interact  |  ESC: Cancel', {
      fontFamily: 'monospace', fontSize: '10px', color: '#94a3b8',
      backgroundColor: '#1a1a2ecc', padding: { x: 8, y: 3 }
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);

    // ESC cancels active dialogue
    this.input.keyboard.on('keydown-ESC', () => {
      if (this.dialogueActive && this.dialogueBox) {
        this.dialogueBox.forceClose();
        this.dialogueActive = false;
        if (this.player) this.player.unlockMovement();
      }
    });

    // Door entry — distance-based check
    this.enteringDoor = false;
    this.doorPositions = [];
    for (const key of Object.keys(BUILDINGS)) {
      const b = BUILDINGS[key];
      const dx = b.x + DOOR_OFFSET.x;
      const dy = b.y + DOOR_OFFSET.y;
      this.doorPositions.push({
        x: (dx + 1) * TILE_SIZE,
        y: (dy + 1) * TILE_SIZE,
        scene: b.scene,
        label: b.label,
        actNumber: b.actNumber
      });
    }

    const tryEnterDoor = () => {
      if (this.dialogueActive || this.enteringDoor || !this.player) return;
      const playerX = this.player.x;
      const playerY = this.player.y;
      const DOOR_RANGE = TILE_SIZE * 2.5;

      for (const door of this.doorPositions) {
        const dist = Math.abs(playerX - door.x) + Math.abs(playerY - door.y);
        if (dist < DOOR_RANGE) {
          if (gameState.isUnlocked(door.actNumber)) {
            this.enteringDoor = true;
            this.cameras.main.fadeOut(300, 0, 0, 0);
            this.cameras.main.on('camerafadeoutcomplete', () => {
              this.scene.start(door.scene, {
                returnX: this.player.x,
                returnY: this.player.y
              });
            });
          } else {
            this.dialogueBox.show(dialogues.locked_door, () => {});
          }
          return;
        }
      }
    };
    this.input.keyboard.on('keydown-SPACE', tryEnterDoor);
    this.input.keyboard.on('keydown-E', tryEnterDoor);

    // Door prompt
    this.doorPrompt = this.add.text(400, 500, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#fbbf24',
      backgroundColor: '#1a1a2ecc', padding: { x: 8, y: 4 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100).setVisible(false);

    this.nearDoor = null;

    // Follower lobsters (after houses complete)
    this.follower = null;
    this.follower2 = null;
    if (gameState.isCompleted(1)) {
      this.follower = new Follower(this, this.player.x + 30, this.player.y);
      if (gameState.isCompleted(3)) {
        this.follower2 = new Follower(this, this.player.x + 50, this.player.y + 20, 0x22c55e, 'MumbaiLocal 🦞');
      }
    } else if (gameState.currentAct === 0) {
      // Welcome NPC near player (close spawn)
      this.guideNpc = new NPC(this, (MAP_WIDTH / 2) * TILE_SIZE + 30, (MAP_HEIGHT - 9) * TILE_SIZE, 'OpenClaw 🦞', NPC_COLORS.openclaw, 14, 'lobster');
      this.guideTalked = false;
      this.physics.add.overlap(this.player, this.guideNpc, () => {
        if (this.dialogueActive) return;
        this.guideNpc.showPrompt();
        if (this.player.isInteracting() && !this.guideTalked) {
          this.guideTalked = true;
          this.guideNpc.hidePrompt();
          this.dialogueBox.show(dialogues.village_welcome, () => {});
        }
      });
    }
  }

  generateMap() {
    const map = [];
    const rng = new Phaser.Math.RandomDataGenerator(['hedera-map']);

    for (let y = 0; y < MAP_HEIGHT; y++) {
      map[y] = [];
      for (let x = 0; x < MAP_WIDTH; x++) {
        map[y][x] = GRASS;
      }
    }

    // Dense forest borders (3 tiles thick on sides, 2 on top/bottom)
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const edgeDist = Math.min(x, y, MAP_WIDTH - 1 - x, MAP_HEIGHT - 1 - y);
        if (edgeDist < 2) {
          map[y][x] = FOREST;
        } else if (edgeDist === 2 && rng.frac() > 0.3) {
          map[y][x] = FOREST;
        }
      }
    }

    // Dark grass patches (organic clusters)
    for (let i = 0; i < 25; i++) {
      const cx = rng.between(5, MAP_WIDTH - 6);
      const cy = rng.between(5, MAP_HEIGHT - 6);
      const size = rng.between(2, 4);
      for (let dy = -size; dy <= size; dy++) {
        for (let dx = -size; dx <= size; dx++) {
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < size && rng.frac() > 0.3) {
            const ny = cy + dy;
            const nx = cx + dx;
            if (ny >= 0 && ny < MAP_HEIGHT && nx >= 0 && nx < MAP_WIDTH && map[ny][nx] === GRASS) {
              map[ny][nx] = DARK_GRASS;
            }
          }
        }
      }
    }

    // Main vertical road (center) — wider, 3 tiles
    const centerX = Math.floor(MAP_WIDTH / 2);
    for (let y = 2; y < MAP_HEIGHT - 2; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (map[y][centerX + dx] !== BUILDING) {
          map[y][centerX + dx] = PATH;
        }
      }
    }

    // Horizontal cross road — at y=15 (middle area)
    const crossY = Math.floor(MAP_HEIGHT / 2);
    for (let x = 3; x < MAP_WIDTH - 3; x++) {
      for (let dy = -1; dy <= 1; dy++) {
        const row = crossY + dy;
        if (row >= 0 && row < MAP_HEIGHT) {
          map[row][x] = PATH;
        }
      }
    }

    // Paths to each building door
    for (const key of Object.keys(BUILDINGS)) {
      const b = BUILDINGS[key];
      const doorX = b.x + DOOR_OFFSET.x;
      const doorY = b.y + DOOR_OFFSET.y;
      const startY = Math.min(doorY, crossY);
      const endY = Math.max(doorY, crossY);
      for (let y = startY; y <= endY; y++) {
        map[y][doorX] = PATH;
        // Wider path near buildings
        if (y <= doorY + 2 && doorX + 1 < MAP_WIDTH) {
          map[y][doorX + 1] = PATH;
        }
      }
    }

    // Village entrance (bottom, wider)
    for (let y = MAP_HEIGHT - 4; y < MAP_HEIGHT - 1; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = centerX + dx;
        if (nx >= 0 && nx < MAP_WIDTH) map[y][nx] = PATH;
      }
    }

    // Small pond (right side)
    const pondX = MAP_WIDTH - 10;
    const pondY = MAP_HEIGHT - 8;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const dist = Math.sqrt((dx * 0.7) ** 2 + dy ** 2);
        if (dist < 2.2) {
          const ny = pondY + dy;
          const nx = pondX + dx;
          if (ny >= 0 && ny < MAP_HEIGHT && nx >= 0 && nx < MAP_WIDTH) {
            map[ny][nx] = WATER;
          }
        }
      }
    }

    // Buildings
    for (const key of Object.keys(BUILDINGS)) {
      const b = BUILDINGS[key];
      for (let y = b.y; y < b.y + b.h; y++) {
        for (let x = b.x; x < b.x + b.w; x++) {
          if (y < MAP_HEIGHT && x < MAP_WIDTH) {
            map[y][x] = BUILDING;
          }
        }
      }
      const dx = b.x + DOOR_OFFSET.x;
      const dy = b.y + DOOR_OFFSET.y;
      if (dy < MAP_HEIGHT && dx < MAP_WIDTH) {
        map[dy][dx] = DOOR;
        if (dx + 1 < MAP_WIDTH) map[dy][dx + 1] = DOOR;
      }
    }

    // Flower clusters (near paths and buildings)
    for (let i = 0; i < 60; i++) {
      const fx = rng.between(4, MAP_WIDTH - 5);
      const fy = rng.between(4, MAP_HEIGHT - 5);
      if (map[fy][fx] === GRASS || map[fy][fx] === DARK_GRASS) {
        map[fy][fx] = FLOWER;
      }
    }

    return map;
  }

  drawMap() {
    const gfx = this.add.graphics();

    // Grass palette for variation
    const grassColors = [0x4a7c59, 0x3d6e4c, 0x528560, 0x456f50, 0x3a6845, 0x4f8058];
    const darkGrassColors = [0x2d5a3a, 0x33613f, 0x285234, 0x2f5c3c];
    const pathColors = [0xc49a6c, 0xd4a574, 0xba9060, 0xcaa270];
    const forestColor = 0x1a3a20;

    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const tile = this.mapData[y][x];
        const hash = (x * 7 + y * 13) % 31;
        let color;

        switch (tile) {
          case GRASS:
            color = grassColors[hash % grassColors.length];
            // Subtle per-tile noise
            color += ((hash * 3) % 5) * 0x010101;
            break;
          case DARK_GRASS:
            color = darkGrassColors[hash % darkGrassColors.length];
            break;
          case PATH:
            color = pathColors[hash % pathColors.length];
            // Path edge darkening
            if (this.isPathEdge(x, y)) {
              color = 0xa07848;
            }
            break;
          case WATER:
            color = 0x2563a0 + ((x + y) % 3) * 0x050810;
            break;
          case FOREST:
            color = forestColor + (hash % 4) * 0x010201;
            break;
          case FLOWER:
            color = grassColors[hash % grassColors.length];
            break;
          case BUILDING:
          case DOOR:
            // Draw grass under buildings (sprites drawn on top)
            color = grassColors[hash % grassColors.length];
            break;
          default:
            color = 0x4a7c59;
        }

        gfx.fillStyle(color, 1);
        gfx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);

        // Grass tufts (darker spots on grass tiles)
        if ((tile === GRASS || tile === DARK_GRASS) && hash % 7 === 0) {
          gfx.fillStyle(color - 0x0a0f0a, 1);
          gfx.fillRect(x * TILE_SIZE + 3, y * TILE_SIZE + 5, 4, 3);
          gfx.fillRect(x * TILE_SIZE + 9, y * TILE_SIZE + 10, 3, 4);
        }

        // Water sparkle
        if (tile === WATER && hash % 5 === 0) {
          gfx.fillStyle(0x4a9ad0, 0.6);
          gfx.fillRect(x * TILE_SIZE + 4, y * TILE_SIZE + 3, 2, 2);
        }
      }
    }

    // Draw flower decorations on FLOWER tiles
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        if (this.mapData[y][x] === FLOWER) {
          const hash = (x * 11 + y * 17) % 7;
          const colors = [0xff6b9d, 0xc084fc, 0xfbbf24, 0xf43f5e, 0xa78bfa, 0x34d399, 0xfb923c];
          const fc = colors[hash];
          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;
          // Small flower cluster
          gfx.fillStyle(fc, 1);
          gfx.fillCircle(px + 4, py + 4, 2);
          gfx.fillCircle(px + 11, py + 7, 2);
          gfx.fillCircle(px + 6, py + 12, 2);
          // Stems
          gfx.fillStyle(0x2d5a3a, 1);
          gfx.fillRect(px + 4, py + 5, 1, 4);
          gfx.fillRect(px + 11, py + 8, 1, 3);
          gfx.fillRect(px + 6, py + 13, 1, 3);
        }
      }
    }

    // Path border stones (small details along path edges)
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        if (this.mapData[y][x] === PATH && this.isPathEdge(x, y)) {
          const hash = (x * 3 + y * 5) % 11;
          if (hash < 3) {
            gfx.fillStyle(0x8a7a60, 1);
            gfx.fillRect(x * TILE_SIZE + (hash * 5), y * TILE_SIZE + (hash * 3) % 12, 3, 3);
          }
        }
      }
    }

    // Building sprites
    for (const key of Object.keys(BUILDINGS)) {
      const b = BUILDINGS[key];
      const centerX = (b.x + b.w / 2) * TILE_SIZE;
      const bottomY = (b.y + b.h) * TILE_SIZE;
      const targetW = (b.w + 2) * TILE_SIZE;
      const scale = targetW / 128;
      this.add.image(centerX, bottomY, key)
        .setOrigin(0.5, 1)
        .setScale(scale)
        .setDepth(2);
    }

    gfx.setDepth(0);
  }

  isPathEdge(x, y) {
    if (this.mapData[y][x] !== PATH) return false;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < MAP_WIDTH && ny >= 0 && ny < MAP_HEIGHT) {
        const t = this.mapData[ny][nx];
        if (t !== PATH && t !== BUILDING && t !== DOOR && t !== BRIDGE) {
          return true;
        }
      }
    }
    return false;
  }

  addDecorations() {
    const rng = new Phaser.Math.RandomDataGenerator(['hedera-deco']);

    // Dense forest border trees (many, packed tightly)
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        if (this.mapData[y][x] === FOREST) {
          // Place tree at every forest tile with slight random offset
          const tx = x * TILE_SIZE + rng.between(-2, 2);
          const ty = y * TILE_SIZE + rng.between(-2, 2);
          const scale = rng.realInRange(0.4, 0.65);
          this.add.image(tx + 8, ty + 8, 'tree')
            .setScale(scale)
            .setDepth(y < 3 ? 1 : 8)
            .setOrigin(0.5, 0.8)
            .setTint(rng.pick([0xffffff, 0xe8f0e0, 0xd8e8d0]));
        }
      }
    }

    // Interior trees (scattered in open grass areas)
    for (let i = 0; i < 12; i++) {
      const tx = rng.between(5, MAP_WIDTH - 6) * TILE_SIZE;
      const ty = rng.between(5, MAP_HEIGHT - 6) * TILE_SIZE;
      const tileX = Math.floor(tx / TILE_SIZE);
      const tileY = Math.floor(ty / TILE_SIZE);
      if (this.mapData[tileY] && (this.mapData[tileY][tileX] === GRASS || this.mapData[tileY][tileX] === DARK_GRASS)) {
        // Check not too close to a building
        let nearBuilding = false;
        for (const key of Object.keys(BUILDINGS)) {
          const b = BUILDINGS[key];
          if (tileX >= b.x - 2 && tileX <= b.x + b.w + 2 && tileY >= b.y - 2 && tileY <= b.y + b.h + 2) {
            nearBuilding = true;
            break;
          }
        }
        if (!nearBuilding) {
          this.add.image(tx, ty, 'tree')
            .setScale(rng.realInRange(0.35, 0.55))
            .setDepth(6)
            .setOrigin(0.5, 0.8);
        }
      }
    }

    // Shrubs (more of them, varied sizes)
    for (let i = 0; i < 20; i++) {
      const sx = rng.between(4, MAP_WIDTH - 5) * TILE_SIZE;
      const sy = rng.between(4, MAP_HEIGHT - 5) * TILE_SIZE;
      const tileX = Math.floor(sx / TILE_SIZE);
      const tileY = Math.floor(sy / TILE_SIZE);
      if (this.mapData[tileY] && (this.mapData[tileY][tileX] === GRASS || this.mapData[tileY][tileX] === DARK_GRASS)) {
        this.add.image(sx, sy, 'shrub')
          .setScale(rng.realInRange(0.7, 1.2))
          .setDepth(4)
          .setTint(rng.pick([0xffffff, 0xe0f0d0, 0xd0e8c0]));
      }
    }

    // Rocks (procedural gray circles)
    const gfx = this.add.graphics().setDepth(3);
    for (let i = 0; i < 15; i++) {
      const rx = rng.between(5, MAP_WIDTH - 5) * TILE_SIZE + rng.between(0, 12);
      const ry = rng.between(5, MAP_HEIGHT - 5) * TILE_SIZE + rng.between(0, 12);
      const tileX = Math.floor(rx / TILE_SIZE);
      const tileY = Math.floor(ry / TILE_SIZE);
      if (this.mapData[tileY] && this.mapData[tileY][tileX] !== PATH && this.mapData[tileY][tileX] !== WATER && this.mapData[tileY][tileX] !== BUILDING) {
        const size = rng.between(2, 5);
        const gray = rng.between(80, 120);
        gfx.fillStyle(Phaser.Display.Color.GetColor(gray, gray + 5, gray - 5), 1);
        gfx.fillCircle(rx, ry, size);
        // Highlight
        gfx.fillStyle(Phaser.Display.Color.GetColor(gray + 20, gray + 25, gray + 15), 0.5);
        gfx.fillCircle(rx - 1, ry - 1, size * 0.5);
      }
    }

    // Mushroom patches (small colored dots near trees and forest edges)
    const mushGfx = this.add.graphics().setDepth(5);
    for (let i = 0; i < 20; i++) {
      const mx = rng.between(4, MAP_WIDTH - 4) * TILE_SIZE + rng.between(2, 12);
      const my = rng.between(4, MAP_HEIGHT - 4) * TILE_SIZE + rng.between(2, 12);
      const tileX = Math.floor(mx / TILE_SIZE);
      const tileY = Math.floor(my / TILE_SIZE);
      const tile = this.mapData[tileY] && this.mapData[tileY][tileX];
      if (tile === GRASS || tile === DARK_GRASS || tile === FOREST) {
        const mushColor = rng.pick([0xd4a574, 0xe8c090, 0xc08050, 0xf0d0a0]);
        // Cap
        mushGfx.fillStyle(mushColor, 1);
        mushGfx.fillCircle(mx, my, 2);
        mushGfx.fillCircle(mx + 5, my + 2, 1.5);
        // Stem
        mushGfx.fillStyle(0xf0e8d0, 1);
        mushGfx.fillRect(mx - 1, my + 1, 2, 2);
      }
    }

    // Water lily pads on pond
    const pondX = (MAP_WIDTH - 10) * TILE_SIZE;
    const pondY = (MAP_HEIGHT - 8) * TILE_SIZE;
    const lilyGfx = this.add.graphics().setDepth(3);
    for (let i = 0; i < 4; i++) {
      const lx = pondX + rng.between(-20, 20);
      const ly = pondY + rng.between(-15, 15);
      lilyGfx.fillStyle(0x2d8a4e, 0.8);
      lilyGfx.fillCircle(lx, ly, 4);
      // Small flower on lily pad
      if (i < 2) {
        lilyGfx.fillStyle(0xffa0c0, 1);
        lilyGfx.fillCircle(lx + 1, ly - 1, 1.5);
      }
    }

    // Fence posts near some buildings (procedural)
    const fenceGfx = this.add.graphics().setDepth(3);
    for (const key of Object.keys(BUILDINGS)) {
      const b = BUILDINGS[key];
      if (rng.frac() > 0.4) continue; // Only some buildings get fences
      const fy = (b.y + b.h + 1) * TILE_SIZE;
      for (let fx = b.x; fx < b.x + b.w; fx += 2) {
        const fpx = fx * TILE_SIZE + 8;
        // Post
        fenceGfx.fillStyle(0x6b4e2e, 1);
        fenceGfx.fillRect(fpx - 1, fy, 3, 6);
        // Top
        fenceGfx.fillStyle(0x8b6e3e, 1);
        fenceGfx.fillRect(fpx - 2, fy - 1, 5, 2);
      }
    }
  }

  createCollisionBodies() {
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const tile = this.mapData[y][x];
        if (tile === WATER || tile === BUILDING || tile === FOREST) {
          const wall = this.add.rectangle(
            x * TILE_SIZE + TILE_SIZE / 2,
            y * TILE_SIZE + TILE_SIZE / 2,
            TILE_SIZE, TILE_SIZE
          ).setVisible(false);
          this.wallGroup.add(wall);
        }
      }
    }

    for (const key of Object.keys(BUILDINGS)) {
      const b = BUILDINGS[key];
      const dx = b.x + DOOR_OFFSET.x;
      const dy = b.y + DOOR_OFFSET.y;
      const zone = this.add.rectangle(
        dx * TILE_SIZE + TILE_SIZE,
        (dy + 1) * TILE_SIZE + TILE_SIZE / 2,
        TILE_SIZE * 2,
        TILE_SIZE
      ).setVisible(false);
      zone.setData('building', key);
      zone.setData('scene', b.scene);
      zone.setData('label', b.label);
      zone.setData('actNumber', b.actNumber);
      this.doorZones.add(zone);
    }
  }

  addBuildingLabels() {
    for (const key of Object.keys(BUILDINGS)) {
      const b = BUILDINGS[key];
      const cx = (b.x + b.w / 2) * TILE_SIZE;
      const cy = (b.y - 1.2) * TILE_SIZE;
      this.add.text(cx, cy, b.label, {
        fontFamily: 'monospace', fontSize: '9px', color: '#ffffff',
        backgroundColor: '#00000088', padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setDepth(20);
    }
  }

  addDoorIndicators() {
    this.doorIndicators = {};
    for (const key of Object.keys(BUILDINGS)) {
      const b = BUILDINGS[key];
      const dx = b.x + DOOR_OFFSET.x;
      const dy = b.y + DOOR_OFFSET.y;

      let color, label;
      if (gameState.isCompleted(b.actNumber)) {
        color = 0xfbbf24;
        label = '✓';
      } else if (gameState.isUnlocked(b.actNumber)) {
        color = 0x4ade80;
        label = '→';
      } else {
        color = 0xef4444;
        label = '✗';
      }

      const indicator = this.add.graphics();
      indicator.fillStyle(color, 1);
      indicator.fillCircle((dx + 2.5) * TILE_SIZE, (dy + 0.5) * TILE_SIZE, 4);
      indicator.setDepth(25);

      this.add.text((dx + 2.5) * TILE_SIZE, (dy + 0.5) * TILE_SIZE, label, {
        fontFamily: 'monospace', fontSize: '8px', color: '#000000'
      }).setOrigin(0.5).setDepth(26);
    }
  }

  handleDoorOverlap(player, zone) {
    const label = zone.getData('label');
    const actNum = zone.getData('actNumber');
    if (gameState.isUnlocked(actNum)) {
      this.doorPrompt.setText(`Press E/Space to enter ${label}`);
    } else {
      this.doorPrompt.setText(`🔒 Complete House ${actNum - 1} first`);
    }
    this.doorPrompt.setVisible(true);
    this.nearDoor = zone;
  }

  update() {
    this.player.update();

    // Show/hide door prompt based on proximity
    let nearAnyDoor = false;
    if (this.player && this.doorPositions) {
      const playerX = this.player.x;
      const playerY = this.player.y;
      const DOOR_RANGE = TILE_SIZE * 2.5;
      for (const door of this.doorPositions) {
        const dist = Math.abs(playerX - door.x) + Math.abs(playerY - door.y);
        if (dist < DOOR_RANGE) {
          nearAnyDoor = true;
          if (gameState.isUnlocked(door.actNumber)) {
            this.doorPrompt.setText(`Press E/Space to enter ${door.label}`);
          } else {
            this.doorPrompt.setText(`🔒 Complete House ${door.actNumber - 1} first`);
          }
          this.doorPrompt.setVisible(true);
          break;
        }
      }
    }
    if (!nearAnyDoor) {
      this.doorPrompt.setVisible(false);
    }

    // Hide guide prompt when not overlapping
    if (this.guideNpc && !this.dialogueActive) {
      this.guideNpc.hidePrompt();
    }

    // Followers follow player
    if (this.follower) {
      this.follower.followPlayer(this.player);
    }
    if (this.follower2 && this.follower) {
      this.follower2.followTarget(this.follower);
    }
  }
}
