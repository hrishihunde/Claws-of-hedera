"""Generate House of Burn sprite (128x128) and cave interior (800x608)."""
from PIL import Image, ImageDraw
import random

# ===== HOUSE 5 SPRITE: HOUSE OF BURN =====
random.seed(50)
W, H = 128, 128
img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# Stone/cave building base
base_y = 35
d.rectangle([10, base_y, 118, 120], fill=(60, 40, 30))
d.rectangle([14, base_y + 4, 114, 118], fill=(50, 35, 25))

# Rough stone texture
for y in range(base_y, 118, 8):
    for x in range(14, 114, 10):
        c = random.choice([(55, 38, 28), (48, 33, 22), (62, 42, 32), (45, 30, 20)])
        d.rectangle([x, y, x+9, y+7], fill=c)

# Dark cave entrance
d.rectangle([40, 70, 88, 120], fill=(20, 12, 8))
d.rectangle([44, 74, 84, 118], fill=(15, 8, 5))

# Fire glow from entrance
for r in range(30, 5, -3):
    alpha_val = 60 - r
    orange = (min(255, 200 + r*2), min(255, 80 + r*3), 20)
    d.ellipse([64-r, 90-r//2, 64+r, 90+r//2], fill=orange)

# Pointed roof (dark stone)
pts = [(5, base_y+2), (64, 8), (123, base_y+2)]
d.polygon(pts, fill=(45, 30, 20))
# Roof texture
for i in range(20):
    rx = random.randint(20, 108)
    ry = random.randint(15, base_y)
    c = random.choice([(50, 34, 24), (40, 28, 18), (55, 38, 28)])
    d.rectangle([rx, ry, rx+6, ry+4], fill=c)

# Chimney with smoke/fire
d.rectangle([85, 10, 100, base_y+5], fill=(55, 38, 28))
d.rectangle([88, 13, 97, base_y+2], fill=(45, 30, 20))
# Fire from chimney
d.ellipse([86, 2, 100, 16], fill=(220, 80, 20))
d.ellipse([88, 4, 98, 13], fill=(255, 140, 30))
d.ellipse([90, 6, 96, 11], fill=(255, 200, 60))

# Flame particles
for i in range(5):
    fx = random.randint(42, 86)
    fy = random.randint(75, 95)
    d.ellipse([fx-2, fy-3, fx+2, fy+1], fill=(255, random.randint(100, 200), 20))

# "BURN" sign
d.rectangle([30, 60, 55, 72], fill=(80, 50, 30))
d.rectangle([32, 62, 53, 70], fill=(60, 35, 20))

# Rocks at base
for i in range(6):
    rx = random.randint(8, 115)
    d.ellipse([rx-5, 115, rx+5, 125], fill=(70, 55, 40))

img.save('/Users/hrishikesh/Desktop/The-Hedera-Game/claws-of-hedera-game/assets/objects/house5.png')
print("✓ house5.png (House of Burn) generated")

# ===== INTERIOR 5: CAVE =====
random.seed(55)
W, H = 800, 608
img = Image.new('RGBA', (W, H), (0, 0, 0, 255))
d = ImageDraw.Draw(img)

# Cave floor — dark brown/gray stone
for y in range(0, H, 20):
    for x in range(0, W, 20):
        base = random.choice([
            (35, 25, 18), (30, 22, 15), (40, 28, 20), (28, 20, 14),
            (38, 26, 19), (32, 24, 17)
        ])
        d.rectangle([x, y, x+19, y+19], fill=base)
        # Stone cracks
        if random.random() > 0.7:
            cx = x + random.randint(2, 16)
            d.line([cx, y, cx+random.randint(-4, 4), y+19],
                   fill=(base[0]-5, base[1]-5, base[2]-3), width=1)

# Cave walls (top area, darker)
wall_h = 120
for y in range(0, wall_h, 12):
    for x in range(0, W, 16):
        c = random.choice([(22, 15, 10), (18, 12, 8), (25, 18, 12), (20, 14, 9)])
        d.rectangle([x, y, x+15, y+11], fill=c)

# Stalactites hanging from ceiling
for i in range(15):
    sx = random.randint(20, 780)
    sw = random.randint(6, 14)
    sh = random.randint(20, 50)
    c = random.choice([(45, 35, 28), (40, 30, 22), (50, 38, 30)])
    pts = [(sx - sw//2, 0), (sx + sw//2, 0), (sx, sh)]
    d.polygon(pts, fill=c)
    # Drip highlight
    d.line([sx, sh-5, sx, sh], fill=(60, 50, 40), width=1)

# Wall/floor transition — rough edge
for x in range(0, W, 8):
    jag = wall_h + random.randint(0, 12)
    d.rectangle([x, wall_h-5, x+7, jag], fill=(28, 20, 14))

# Dark patches (cave shadows)
for i in range(10):
    cx = random.randint(50, 750)
    cy = random.randint(150, 550)
    size = random.randint(30, 70)
    for r in range(size, 0, -5):
        alpha = max(0, 20 - r//4)
        c = (15 + alpha, 10 + alpha, 8 + alpha)
        d.ellipse([cx-r, cy-r//2, cx+r, cy+r//2], fill=c)

# Central fire pit area
pit_x, pit_y = 400, 320
# Stone circle
for angle_deg in range(0, 360, 30):
    import math
    angle = math.radians(angle_deg)
    sx = int(pit_x + 60 * math.cos(angle))
    sy = int(pit_y + 45 * math.sin(angle))
    sc = random.choice([(80, 65, 50), (70, 58, 42), (90, 72, 55)])
    d.ellipse([sx-8, sy-6, sx+8, sy+6], fill=sc)
    d.ellipse([sx-5, sy-4, sx+5, sy+3], fill=(sc[0]+15, sc[1]+12, sc[2]+10))

# Char marks inside pit
d.ellipse([pit_x-45, pit_y-30, pit_x+45, pit_y+30], fill=(15, 10, 8))
d.ellipse([pit_x-35, pit_y-22, pit_x+35, pit_y+22], fill=(10, 6, 4))

# Fire glow on ground
for r in range(80, 10, -5):
    intensity = (80 - r) * 2
    c = (min(255, 40 + intensity), min(255, 20 + intensity//2), min(255, 10 + intensity//4))
    d.ellipse([pit_x-r, pit_y-r*0.6, pit_x+r, pit_y+r*0.6], fill=c)

# Scattered rocks
for i in range(20):
    rx = random.randint(30, 770)
    ry = random.randint(150, 580)
    rs = random.randint(4, 10)
    rc = random.choice([(65, 55, 42), (55, 45, 35), (75, 62, 48)])
    d.ellipse([rx-rs, ry-rs//2, rx+rs, ry+rs//2], fill=rc)
    d.ellipse([rx-rs+2, ry-rs//2+1, rx+rs-3, ry], fill=(rc[0]+12, rc[1]+10, rc[2]+8))

# Cave crystals (blue/cyan, small clusters)
crystal_spots = [(650, 200), (150, 450), (700, 480)]
for cx, cy in crystal_spots:
    for j in range(3):
        ch = random.randint(15, 30)
        cw = random.randint(3, 6)
        ox = random.randint(-12, 12)
        pts = [(cx+ox-cw, cy), (cx+ox+cw, cy), (cx+ox, cy-ch)]
        d.polygon(pts, fill=(60, 130, 200))
        d.polygon([(cx+ox-cw+1, cy-1), (cx+ox+cw-1, cy-1), (cx+ox, cy-ch+3)],
                  fill=(100, 170, 240))

# Torch sconces on walls
for tx in [100, 300, 500, 700]:
    # Bracket
    d.rectangle([tx-3, wall_h-15, tx+3, wall_h+10], fill=(70, 50, 35))
    # Flame
    d.ellipse([tx-6, wall_h-25, tx+6, wall_h-10], fill=(220, 100, 20))
    d.ellipse([tx-4, wall_h-22, tx+4, wall_h-13], fill=(255, 160, 40))
    d.ellipse([tx-2, wall_h-19, tx+2, wall_h-15], fill=(255, 220, 80))

# Border
d.rectangle([0, 0, W, 3], fill=(12, 8, 5))
d.rectangle([0, 0, 3, H], fill=(12, 8, 5))
d.rectangle([W-3, 0, W, H], fill=(12, 8, 5))
d.rectangle([0, H-3, W, H], fill=(12, 8, 5))

# Door (bottom center)
door_x = W // 2 - 20
d.rectangle([door_x, H - 35, door_x + 40, H], fill=(45, 32, 22))
d.rectangle([door_x + 2, H - 33, door_x + 38, H - 2], fill=(35, 25, 18))
# Door handle
d.ellipse([door_x + 28, H - 20, door_x + 34, H - 14], fill=(180, 100, 30))

img.save('/Users/hrishikesh/Desktop/The-Hedera-Game/claws-of-hedera-game/assets/objects/interior5.png')
print("✓ interior5.png (cave) generated")
