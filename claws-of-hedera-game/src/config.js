export const TILE_SIZE = 16;
export const MAP_WIDTH = 54;
export const MAP_HEIGHT = 30;
export const PLAYER_SPEED = 120;
export const SCALE = 1;

// 6 buildings in a compact arc
export const BUILDINGS = {
  house1: { x: 3,  y: 6,  w: 6, h: 5, label: '1: Agent House',      scene: 'House1Scene', color: 0xB85C1E, actNumber: 1 },
  house2: { x: 11, y: 4,  w: 6, h: 5, label: '2: Claws of Hedera', scene: 'House2Scene', color: 0x2563EB, actNumber: 2 },
  house3: { x: 19, y: 3,  w: 6, h: 5, label: '3: House of Claws',   scene: 'House3Scene', color: 0x7C3AED, actNumber: 3 },
  house4: { x: 27, y: 3,  w: 6, h: 5, label: '4: The Forge',        scene: 'House4Scene', color: 0xCA8A04, actNumber: 4 },
  house5: { x: 35, y: 4,  w: 6, h: 5, label: '5: House of Burn',    scene: 'House5Scene', color: 0xDC2626, actNumber: 5 },
  house6: { x: 43, y: 6,  w: 5, h: 6, label: '6: House of Mirrors', scene: 'House6Scene', color: 0x4B0082, actNumber: 6 },
};

// Door positions relative to building (bottom center)
export const DOOR_OFFSET = { x: 2, y: 4 };

// NPC colors
export const NPC_COLORS = {
  openclaw:    0xcc2222,  // red lobster
  registrar:   0x3b82f6,
  submolt:     0xa855f7,
  mumbaiLocal: 0x22c55e,
  wanderScope: 0x06b6d4,
  chowPatty:   0xef4444,
  minter:      0xeab308,
  verifier:    0xe2e8f0,
};
