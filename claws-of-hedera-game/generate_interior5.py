"""Generate House of Mirrors interior (800x608) for House 5."""
from PIL import Image, ImageDraw
import random

random.seed(55)
W, H = 800, 608
img = Image.new('RGBA', (W, H), (0, 0, 0, 255))
d = ImageDraw.Draw(img)

# Floor — polished dark marble
for y in range(0, H, 28):
    for x in range(0, W, 28):
        base = random.choice([(25,28,38), (22,25,35), (28,31,42), (20,23,32)])
        d.rectangle([x, y, x+27, y+27], fill=base)
        # Marble veins
        if random.random() > 0.7:
            vx = x + random.randint(2, 24)
            d.line([vx, y, vx+random.randint(-5,5), y+27], fill=(base[0]+12, base[1]+14, base[2]+18), width=1)

# Reflective floor highlights
for i in range(30):
    rx = random.randint(50, 750)
    ry = random.randint(200, 580)
    d.ellipse([rx-15, ry-3, rx+15, ry+3], fill=(40, 45, 60, 40))

wall_h = 140

# Walls — dark mystical
d.rectangle([0, 0, W, wall_h], fill=(18, 20, 35))
# Wall pattern — subtle grid
for y in range(0, wall_h, 16):
    for x in range(0, W, 20):
        c = random.choice([(20,22,38), (18,20,35), (22,24,40)])
        d.rectangle([x, y, x+19, y+15], fill=c)

# Ornate trim
d.rectangle([0, wall_h-6, W, wall_h+6], fill=(60, 50, 80))
d.line([0, wall_h-6, W, wall_h-6], fill=(80, 65, 110))
d.line([0, wall_h+6, W, wall_h+6], fill=(40, 32, 55))

# Border
d.rectangle([0, 0, W, 4], fill=(15, 12, 25))
d.rectangle([0, 0, 4, H], fill=(15, 12, 25))
d.rectangle([W-4, 0, W, H], fill=(15, 12, 25))
d.rectangle([0, H-4, W, H], fill=(15, 12, 25))

# === 4 LARGE MIRRORS ===
mirrors = [
    (130, 220, 'Requests'),
    (310, 220, 'Bids'),
    (490, 220, 'Payments'),
    (670, 220, 'Delivery'),
]

for mx, my, label in mirrors:
    mw, mh = 120, 160
    # Mirror frame (ornate gold)
    d.rectangle([mx-mw//2-6, my-mh//2-6, mx+mw//2+6, my+mh//2+6], fill=(100, 75, 30))
    d.rectangle([mx-mw//2-4, my-mh//2-4, mx+mw//2+4, my+mh//2+4], fill=(140, 110, 45))
    d.rectangle([mx-mw//2-2, my-mh//2-2, mx+mw//2+2, my+mh//2+2], fill=(120, 90, 35))
    # Mirror surface (reflective gradient)
    for gy in range(my-mh//2, my+mh//2):
        t = (gy - (my-mh//2)) / mh
        r = int(30 + t * 25)
        g = int(40 + t * 35)
        b = int(70 + t * 50)
        d.line([mx-mw//2, gy, mx+mw//2, gy], fill=(r, g, b))
    # Mirror shine (top-left highlight)
    d.polygon([
        (mx-mw//2+5, my-mh//2+5),
        (mx-mw//2+35, my-mh//2+5),
        (mx-mw//2+5, my-mh//2+50)
    ], fill=(80, 100, 140, 100))
    # Glow around mirror
    for gw in range(3):
        alpha = 60 - gw * 20
        gc = (100, 140, 220, alpha)
        # Can't do alpha with rectangle, use lighter color
        lc = (25 + gw*3, 30 + gw*4, 50 + gw*8)
        d.rectangle([mx-mw//2-8-gw, my-mh//2-8-gw, mx+mw//2+8+gw, my+mh//2+8+gw], outline=lc)
    # Corner ornaments on frame
    for cx, cy in [(mx-mw//2-4, my-mh//2-4), (mx+mw//2+4, my-mh//2-4),
                   (mx-mw//2-4, my+mh//2+4), (mx+mw//2+4, my+mh//2+4)]:
        d.ellipse([cx-5, cy-5, cx+5, cy+5], fill=(160, 130, 55))

# Small wall mirrors (decorative, on back wall)
for wx in [50, 200, 400, 600, 750]:
    d.rectangle([wx-15, 25, wx+15, 85], fill=(90, 70, 30))
    d.rectangle([wx-12, 28, wx+12, 82], fill=(100, 80, 35))
    for gy in range(30, 80):
        t = (gy - 30) / 50
        r = int(25 + t * 20)
        g = int(35 + t * 30)
        b = int(60 + t * 40)
        d.line([wx-10, gy, wx+10, gy], fill=(r, g, b))

# Floor candelabras between mirrors
for cx in [220, 400, 580]:
    # Base
    d.rectangle([cx-8, 360, cx+8, 400], fill=(80, 65, 40))
    d.rectangle([cx-12, 395, cx+12, 400], fill=(90, 72, 45))
    # Candle
    d.rectangle([cx-3, 340, cx+3, 362], fill=(220, 210, 180))
    # Flame
    d.ellipse([cx-5, 330, cx+5, 345], fill=(255, 200, 60))
    d.ellipse([cx-3, 333, cx+3, 342], fill=(255, 240, 120))
    # Glow
    d.ellipse([cx-15, 320, cx+15, 355], fill=(255, 200, 60, 30))

# Mystical runes on floor
import math
center_x, center_y = 400, 420
radius = 120
for i in range(12):
    angle = i * math.pi / 6
    rx = int(center_x + radius * math.cos(angle))
    ry = int(center_y + radius * math.sin(angle) * 0.6)  # perspective
    d.ellipse([rx-4, ry-4, rx+4, ry+4], fill=(50, 60, 100))
# Circle
for i in range(360):
    angle = i * math.pi / 180
    rx = int(center_x + radius * math.cos(angle))
    ry = int(center_y + radius * math.sin(angle) * 0.6)
    d.rectangle([rx, ry, rx+1, ry+1], fill=(40, 50, 80))
# Inner circle
for i in range(360):
    angle = i * math.pi / 180
    rx = int(center_x + 60 * math.cos(angle))
    ry = int(center_y + 60 * math.sin(angle) * 0.6)
    d.rectangle([rx, ry, rx+1, ry+1], fill=(45, 55, 90))

# Door (bottom center)
door_x = W // 2 - 20
d.rectangle([door_x, H - 40, door_x + 40, H], fill=(50, 45, 70))
d.rectangle([door_x + 2, H - 38, door_x + 38, H - 2], fill=(40, 35, 58))
d.ellipse([door_x + 28, H - 22, door_x + 34, H - 16], fill=(100, 140, 220))

img.save('/Users/hrishikesh/Desktop/The-Hedera-Game/claws-of-hedera-game/assets/objects/interior5.png')
print("✓ interior5.png generated")
