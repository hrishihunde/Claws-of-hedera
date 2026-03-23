import sharp from 'sharp';
import { readdir, mkdir } from 'fs/promises';
import path from 'path';

const ASSET_SRC = '../legend of faune files/Assets';
const OUT_DIR = './assets/sprites';

async function combineFrames(srcDir, outName, frameCount = 8) {
  const files = [];
  for (let i = 1; i <= frameCount; i++) {
    const name = `${path.basename(srcDir)}-${i}.png`;
    files.push(path.join(srcDir, name));
  }

  // Get dimensions from first frame
  const meta = await sharp(files[0]).metadata();
  const fw = meta.width;
  const fh = meta.height;

  // Composite all frames side by side into a horizontal sprite sheet
  const composites = [];
  for (let i = 0; i < files.length; i++) {
    composites.push({
      input: files[i],
      left: i * fw,
      top: 0
    });
  }

  await sharp({
    create: {
      width: fw * frameCount,
      height: fh,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite(composites)
    .png()
    .toFile(path.join(OUT_DIR, outName));

  console.log(`  Created ${outName} (${fw}x${fh} x ${frameCount} frames)`);
  return { fw, fh, frameCount };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const spriteBase = path.join(ASSET_SRC, 'Sprites/Player/sprites');

  console.log('Building player sprite sheets...');

  // Walk animations
  await combineFrames(path.join(spriteBase, 'walk-down'), 'player-walk-down.png', 8);
  await combineFrames(path.join(spriteBase, 'walk-up'), 'player-walk-up.png', 8);
  await combineFrames(path.join(spriteBase, 'walk-side'), 'player-walk-side.png', 8);

  // Run animations (for potential future use)
  await combineFrames(path.join(spriteBase, 'run-down'), 'player-run-down.png', 8);
  await combineFrames(path.join(spriteBase, 'run-up'), 'player-run-up.png', 8);
  await combineFrames(path.join(spriteBase, 'run-side'), 'player-run-side.png', 8);

  // Copy environment tiles
  const envSrc = path.join(ASSET_SRC, 'Environment/PNG');
  const tilesOut = './assets/tilesets';
  await mkdir(tilesOut, { recursive: true });

  await sharp(path.join(envSrc, 'tiles.png')).png().toFile(path.join(tilesOut, 'tiles.png'));
  await sharp(path.join(envSrc, 'animated-tiles.png')).png().toFile(path.join(tilesOut, 'animated-tiles.png'));
  await sharp(path.join(envSrc, 'tree.png')).png().toFile(path.join(tilesOut, 'tree.png'));
  await sharp(path.join(envSrc, 'shrub.png')).png().toFile(path.join(tilesOut, 'shrub.png'));

  console.log('  Copied environment tilesets');
  console.log('Done!');
}

main().catch(console.error);
