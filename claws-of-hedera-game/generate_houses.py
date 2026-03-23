"""Generate 5 pixel art house sprites (128x128, transparent BG) for Claws of Hedera."""
from PIL import Image, ImageDraw

def draw_house(palette, filename):
    """Draw a Stardew-style house with the given color palette at 128x128."""
    W, H = 128, 128
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    roof = palette['roof']
    roof_dark = palette['roof_dark']
    roof_edge = palette['roof_edge']
    wall = palette['wall']
    wall_dark = palette['wall_dark']
    wall_accent = palette['wall_accent']
    door = palette['door']
    door_dark = palette['door_dark']
    door_knob = palette['door_knob']
    window = palette['window']
    window_light = palette['window_light']
    window_frame = palette['window_frame']
    chimney = palette['chimney']
    chimney_dark = palette['chimney_dark']
    bush = palette['bush']
    bush_dark = palette['bush_dark']
    flower = palette['flower']
    ground = palette['ground']
    ground_dark = palette['ground_dark']
    foundation = palette['foundation']

    # === GROUND (bottom 14px) ===
    d.rectangle([0, 114, 127, 127], fill=ground)
    for gx in range(4, 124, 10):
        d.rectangle([gx, 112, gx+3, 114], fill=ground)
        d.rectangle([gx+5, 113, gx+7, 114], fill=ground_dark)

    # === FOUNDATION (stone base) ===
    d.rectangle([14, 102, 113, 114], fill=foundation)
    for fx in range(16, 112, 8):
        d.line([fx, 106, fx+4, 106], fill=wall_dark)
        d.line([fx+3, 110, fx+7, 110], fill=wall_dark)

    # === WALLS ===
    d.rectangle([16, 50, 111, 102], fill=wall)
    # Horizontal board lines
    for wy in range(56, 102, 6):
        d.line([16, wy, 111, wy], fill=wall_dark)
    # Vertical board accents
    for wx in [30, 64, 97]:
        d.line([wx, 50, wx, 102], fill=wall_accent)

    # === CHIMNEY (upper left) ===
    d.rectangle([25, 16, 35, 48], fill=chimney)
    d.rectangle([24, 14, 36, 18], fill=chimney_dark)  # cap
    d.line([25, 26, 35, 26], fill=chimney_dark)
    d.line([25, 36, 35, 36], fill=chimney_dark)
    # Smoke puffs
    d.ellipse([27, 6, 36, 14], fill=(200, 200, 200, 130))
    d.ellipse([30, 0, 38, 8], fill=(210, 210, 210, 90))
    d.ellipse([25, 2, 32, 9], fill=(195, 195, 195, 70))

    # === ROOF (main triangle) ===
    for row in range(0, 30):
        left = 64 - int(row * 2.2) - 3
        right = 64 + int(row * 2.2) + 3
        y = 50 - row
        if left < 8: left = 8
        if right > 119: right = 119
        d.line([left, y, right, y], fill=roof)

    # Roof shingle lines
    for ry in range(24, 50, 5):
        left = 64 - int((50 - ry) * 2.2) - 3
        right = 64 + int((50 - ry) * 2.2) + 3
        if left < 8: left = 8
        if right > 119: right = 119
        d.line([left, ry, right, ry], fill=roof_dark)
    # Offset shingle tick marks
    for ry in range(26, 50, 5):
        left = 64 - int((50 - ry) * 2.2) - 3
        right = 64 + int((50 - ry) * 2.2) + 3
        if left < 8: left = 8
        if right > 119: right = 119
        for sx in range(left + 4, right - 2, 8):
            d.line([sx, ry, sx, ry+2], fill=roof_dark)

    # Roof edge / overhang
    d.line([6, 50, 121, 50], fill=roof_edge, width=2)
    d.line([4, 51, 123, 51], fill=roof_edge, width=3)

    # Ridge line
    d.line([60, 20, 68, 20], fill=roof_edge, width=2)

    # === FRONT GABLE (center triangle above door) ===
    for row in range(0, 18):
        left = 64 - int(row * 1.4)
        right = 64 + int(row * 1.4)
        y = 50 - row
        d.line([left, y, right, y], fill=wall_accent)

    # Gable outline
    d.line([64, 32, 64 - 25, 50], fill=roof_dark, width=2)
    d.line([64, 32, 64 + 25, 50], fill=roof_dark, width=2)

    # Small attic window in gable
    d.rectangle([57, 36, 71, 46], fill=window_frame)
    d.rectangle([58, 37, 70, 45], fill=window)
    d.line([64, 37, 64, 45], fill=window_frame)
    d.line([58, 41, 70, 41], fill=window_frame)
    d.rectangle([58, 37, 63, 40], fill=window_light)  # glare

    # === DOOR (centered, arched) ===
    d.rectangle([53, 74, 75, 102], fill=door)
    d.pieslice([53, 68, 75, 84], 180, 360, fill=door)
    # Door panels
    d.rectangle([56, 80, 62, 88], fill=door_dark)
    d.rectangle([66, 80, 72, 88], fill=door_dark)
    d.rectangle([56, 92, 62, 100], fill=door_dark)
    d.rectangle([66, 92, 72, 100], fill=door_dark)
    # Doorknob
    d.ellipse([69, 90, 73, 94], fill=door_knob)
    # Door frame
    d.rectangle([50, 68, 53, 102], fill=wall_dark)
    d.rectangle([75, 68, 78, 102], fill=wall_dark)
    # Arch keystone
    d.rectangle([62, 67, 66, 70], fill=wall_dark)
    # Steps
    d.rectangle([48, 102, 80, 107], fill=foundation)
    d.rectangle([45, 107, 83, 114], fill=foundation)
    # Step edge
    d.line([45, 107, 83, 107], fill=wall_dark)

    # === LEFT WINDOW ===
    d.rectangle([24, 64, 42, 80], fill=window_frame)
    d.rectangle([26, 66, 40, 78], fill=window)
    d.line([33, 66, 33, 78], fill=window_frame)
    d.line([26, 72, 40, 72], fill=window_frame)
    d.rectangle([26, 66, 32, 71], fill=window_light)
    # Sill
    d.rectangle([22, 80, 44, 83], fill=window_frame)
    # Shutters
    d.rectangle([20, 64, 24, 80], fill=roof)
    d.rectangle([42, 64, 46, 80], fill=roof)
    d.line([22, 72, 22, 72], fill=roof_dark)
    d.line([44, 72, 44, 72], fill=roof_dark)

    # === RIGHT WINDOW ===
    d.rectangle([86, 64, 104, 80], fill=window_frame)
    d.rectangle([88, 66, 102, 78], fill=window)
    d.line([95, 66, 95, 78], fill=window_frame)
    d.line([88, 72, 102, 72], fill=window_frame)
    d.rectangle([88, 66, 94, 71], fill=window_light)
    # Sill
    d.rectangle([84, 80, 106, 83], fill=window_frame)
    # Shutters
    d.rectangle([82, 64, 86, 80], fill=roof)
    d.rectangle([104, 64, 108, 80], fill=roof)

    # === BUSHES ===
    # Left bush cluster
    d.ellipse([6, 98, 24, 114], fill=bush)
    d.ellipse([2, 100, 18, 114], fill=bush_dark)
    d.ellipse([14, 96, 30, 112], fill=bush)
    d.ellipse([10, 94, 22, 104], fill=bush)
    # Leaf highlights
    d.ellipse([8, 100, 12, 104], fill=(bush[0]+20, bush[1]+20, bush[2]+10))

    # Right bush cluster
    d.ellipse([104, 98, 122, 114], fill=bush)
    d.ellipse([108, 100, 126, 114], fill=bush_dark)
    d.ellipse([98, 96, 114, 112], fill=bush)
    d.ellipse([106, 94, 118, 104], fill=bush)
    d.ellipse([112, 100, 116, 104], fill=(bush[0]+20, bush[1]+20, bush[2]+10))

    # === FLOWER POT (left of door) ===
    d.polygon([(42, 102), (46, 114), (38, 114)], fill=palette.get('pot', (160, 80, 50)))
    d.line([38, 114, 46, 114], fill=wall_dark)
    # Flowers
    for fx, fy in [(38, 94), (42, 92), (46, 94), (40, 96)]:
        d.ellipse([fx-3, fy-3, fx+3, fy+3], fill=flower)
        d.ellipse([fx-1, fy-1, fx+1, fy+1], fill=(min(flower[0]+40,255), min(flower[1]+40,255), min(flower[2]+40,255)))
    # Stems
    d.line([40, 102, 39, 96], fill=bush, width=1)
    d.line([42, 102, 43, 93], fill=bush, width=1)
    d.line([44, 102, 45, 95], fill=bush, width=1)

    # === WINDOW BOX (right side, under right window) ===
    d.rectangle([84, 83, 106, 88], fill=palette.get('pot', (160, 80, 50)))
    d.line([84, 83, 106, 83], fill=wall_dark)
    for fx in range(86, 104, 4):
        d.ellipse([fx-2, 78, fx+3, 84], fill=flower)
        d.ellipse([fx-1, 80, fx+1, 82], fill=(min(flower[0]+40,255), min(flower[1]+40,255), min(flower[2]+40,255)))
    # Leaf greens
    for fx in range(85, 105, 5):
        d.ellipse([fx, 80, fx+3, 84], fill=bush)

    # === LANTERN (right of door) ===
    d.rectangle([80, 72, 82, 78], fill=chimney_dark)
    d.rectangle([78, 78, 84, 84], fill=(240, 220, 120, 200))
    d.ellipse([77, 77, 85, 85], fill=(255, 240, 150, 80))  # glow

    img.save(filename)
    print(f"  ✓ {filename}")


# === 5 HOUSE PALETTES ===

palettes = {
    'house1': {  # Agent House — warm rustic red/brown
        'roof': (74, 107, 107), 'roof_dark': (55, 82, 82), 'roof_edge': (45, 72, 72),
        'wall': (139, 74, 60), 'wall_dark': (110, 58, 45), 'wall_accent': (155, 88, 70),
        'door': (160, 104, 40), 'door_dark': (130, 82, 30), 'door_knob': (220, 190, 100),
        'window': (74, 122, 155), 'window_light': (168, 208, 230), 'window_frame': (60, 50, 40),
        'chimney': (107, 74, 60), 'chimney_dark': (80, 55, 45),
        'bush': (90, 138, 74), 'bush_dark': (70, 110, 58),
        'flower': (232, 138, 170), 'pot': (160, 82, 50),
        'ground': (120, 176, 88), 'ground_dark': (95, 148, 70),
        'foundation': (140, 130, 120),
    },
    'house2': {  # Claws of Hedera — cool blue/tech
        'roof': (45, 65, 110), 'roof_dark': (35, 50, 88), 'roof_edge': (30, 42, 75),
        'wall': (60, 85, 140), 'wall_dark': (45, 65, 110), 'wall_accent': (75, 100, 155),
        'door': (55, 130, 190), 'door_dark': (40, 105, 160), 'door_knob': (180, 220, 255),
        'window': (100, 170, 220), 'window_light': (180, 220, 250), 'window_frame': (35, 45, 65),
        'chimney': (50, 60, 90), 'chimney_dark': (38, 48, 72),
        'bush': (60, 120, 100), 'bush_dark': (45, 95, 80),
        'flower': (100, 180, 255), 'pot': (70, 90, 130),
        'ground': (120, 176, 88), 'ground_dark': (95, 148, 70),
        'foundation': (100, 110, 130),
    },
    'house3': {  # House of Claws — purple/violet marketplace
        'roof': (90, 55, 120), 'roof_dark': (70, 40, 95), 'roof_edge': (60, 32, 82),
        'wall': (120, 75, 150), 'wall_dark': (95, 58, 120), 'wall_accent': (140, 90, 165),
        'door': (160, 100, 50), 'door_dark': (130, 78, 38), 'door_knob': (220, 180, 100),
        'window': (140, 120, 200), 'window_light': (200, 185, 240), 'window_frame': (55, 35, 70),
        'chimney': (85, 55, 100), 'chimney_dark': (65, 40, 78),
        'bush': (90, 130, 80), 'bush_dark': (72, 105, 62),
        'flower': (220, 130, 220), 'pot': (130, 70, 100),
        'ground': (120, 176, 88), 'ground_dark': (95, 148, 70),
        'foundation': (120, 110, 130),
    },
    'house4': {  # The Forge — warm amber/orange smithy
        'roof': (100, 55, 30), 'roof_dark': (78, 42, 22), 'roof_edge': (68, 35, 18),
        'wall': (160, 110, 60), 'wall_dark': (130, 88, 45), 'wall_accent': (175, 125, 75),
        'door': (140, 70, 25), 'door_dark': (110, 55, 18), 'door_knob': (240, 200, 80),
        'window': (220, 160, 80), 'window_light': (250, 210, 130), 'window_frame': (80, 50, 25),
        'chimney': (90, 50, 30), 'chimney_dark': (70, 38, 22),
        'bush': (100, 130, 60), 'bush_dark': (78, 105, 45),
        'flower': (240, 140, 50), 'pot': (150, 80, 40),
        'ground': (120, 176, 88), 'ground_dark': (95, 148, 70),
        'foundation': (135, 115, 95),
    },
    'house5': {  # The Watchtower — dark teal/cyan observatory
        'roof': (30, 80, 90), 'roof_dark': (22, 62, 72), 'roof_edge': (18, 52, 60),
        'wall': (50, 100, 110), 'wall_dark': (38, 78, 88), 'wall_accent': (65, 115, 125),
        'door': (45, 140, 155), 'door_dark': (35, 112, 125), 'door_knob': (160, 240, 250),
        'window': (80, 190, 210), 'window_light': (160, 230, 245), 'window_frame': (30, 55, 62),
        'chimney': (40, 70, 78), 'chimney_dark': (30, 55, 62),
        'bush': (50, 120, 90), 'bush_dark': (38, 95, 70),
        'flower': (80, 220, 220), 'pot': (55, 90, 100),
        'ground': (120, 176, 88), 'ground_dark': (95, 148, 70),
        'foundation': (90, 115, 120),
    },
}

out_dir = '/Users/hrishikesh/Desktop/The-Hedera-Game/claws-of-hedera-game/assets/objects'
print("Generating 5 house sprites (128x128)...")
for name, pal in palettes.items():
    draw_house(pal, f'{out_dir}/{name}.png')
print("Done!")
