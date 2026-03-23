"""Generate forge interior background (800x608) for House 4."""
from PIL import Image, ImageDraw
import random

def draw_wood_floor(d, W, H, color, color_dark, plank_h=20):
    for y in range(0, H, plank_h):
        for x in range(0, W, 48):
            offset = (y // plank_h % 2) * 24
            px = x + offset
            c = color if (x // 48 + y // plank_h) % 2 == 0 else color_dark
            d.rectangle([px, y, px + 47, y + plank_h - 1], fill=c)
            d.line([px, y, px + 47, y], fill=(c[0]-15, c[1]-12, c[2]-8))

random.seed(45)
W, H = 800, 608
img = Image.new('RGBA', (W, H), (0, 0, 0, 255))
d = ImageDraw.Draw(img)

# Floor — dark stone
for y in range(0, H, 24):
    for x in range(0, W, 32):
        c = random.choice([(55,48,42), (50,44,38), (60,52,45), (48,42,36)])
        d.rectangle([x, y, x+31, y+23], fill=c)
        d.line([x, y, x+31, y], fill=(c[0]-10, c[1]-10, c[2]-8))
        d.line([x, y, x, y+23], fill=(c[0]-8, c[1]-8, c[2]-6))

wall_h = 160

# Walls — dark forge walls
d.rectangle([0, 0, W, wall_h], fill=(40, 30, 25))
# Stone wall texture
for y in range(0, wall_h, 20):
    for x in range(0, W, 30):
        offset = (y // 20 % 2) * 15
        px = x + offset
        c = random.choice([(45,35,28), (42,32,26), (50,38,30)])
        d.rectangle([px, y, px+28, y+18], fill=c)
        d.line([px, y, px+28, y], fill=(35, 26, 20))
        d.line([px, y, px, y+18], fill=(35, 26, 20))

# Wall trim
d.rectangle([0, wall_h-4, W, wall_h+4], fill=(80, 55, 35))
d.line([0, wall_h-4, W, wall_h-4], fill=(60, 40, 25))

# Border
d.rectangle([0, 0, W, 4], fill=(30, 22, 16))
d.rectangle([0, 0, 4, H], fill=(30, 22, 16))
d.rectangle([W-4, 0, W, H], fill=(30, 22, 16))
d.rectangle([0, H-4, W, H], fill=(30, 22, 16))

# === FORGE (center) ===
# Forge base — large stone platform
fx, fy = 320, 220
fw, fh = 160, 120
d.rectangle([fx, fy, fx+fw, fy+fh], fill=(70, 55, 45))
d.rectangle([fx+4, fy+4, fx+fw-4, fy+fh-4], fill=(85, 65, 50))
# Forge opening (fire area)
d.rectangle([fx+20, fy+15, fx+fw-20, fy+fh-20], fill=(30, 15, 10))
# Fire glow
d.ellipse([fx+30, fy+25, fx+fw-30, fy+fh-30], fill=(180, 80, 20))
d.ellipse([fx+40, fy+35, fx+fw-40, fy+fh-40], fill=(220, 120, 30))
d.ellipse([fx+50, fy+45, fx+fw-50, fy+fh-50], fill=(255, 180, 50))
# Forge chimney/hood
d.polygon([(fx-10, fy), (fx+fw+10, fy), (fx+fw-20, fy-80), (fx+20, fy-80)], fill=(60, 45, 35))
d.rectangle([fx+30, fy-120, fx+fw-30, fy-80], fill=(55, 40, 30))
# Smoke from chimney
d.ellipse([fx+50, fy-140, fx+80, fy-120], fill=(100, 95, 90, 100))
d.ellipse([fx+60, fy-155, fx+85, fy-138], fill=(110, 105, 100, 70))

# Anvil to the right of forge
ax, ay = 520, 280
d.rectangle([ax, ay+10, ax+50, ay+40], fill=(90, 90, 95))
d.rectangle([ax+5, ay, ax+45, ay+12], fill=(100, 100, 105))
d.rectangle([ax+15, ay+40, ax+35, ay+55], fill=(80, 80, 85))
# Hammer on anvil
d.rectangle([ax+10, ay-5, ax+40, ay+2], fill=(120, 100, 70))
d.rectangle([ax+30, ay-12, ax+42, ay+5], fill=(110, 110, 115))

# Tool rack on left wall
for ty in range(40, 140, 25):
    d.rectangle([30, ty, 80, ty+5], fill=(90, 65, 40))
    # Tools hanging
    tool_c = (100, 100, 105)
    d.rectangle([40, ty+5, 44, ty+20], fill=tool_c)
    d.rectangle([55, ty+5, 58, ty+25], fill=tool_c)
    d.rectangle([68, ty+5, 72, ty+18], fill=tool_c)

# Barrel storage right
for bx, by in [(680, 380), (720, 390), (700, 420), (660, 410)]:
    d.ellipse([bx-14, by-18, bx+14, by+18], fill=(100, 70, 42))
    d.line([bx-14, by-6, bx+14, by-6], fill=(130, 100, 60))
    d.line([bx-14, by+6, bx+14, by+6], fill=(130, 100, 60))
    d.ellipse([bx-11, by-18, bx+11, by-14], fill=(85, 58, 35))

# Work bench left
d.rectangle([40, 250, 180, 310], fill=(110, 78, 48))
d.rectangle([42, 252, 178, 252], fill=(130, 95, 60))
# Items on bench
d.rectangle([60, 240, 80, 252], fill=(90, 90, 95))  # metal
d.rectangle([100, 242, 120, 252], fill=(160, 130, 50))  # gold ingot
d.rectangle([140, 244, 160, 252], fill=(180, 80, 20))  # hot metal

# Lava/fire channels in floor (decorative)
for cx in range(200, 600, 200):
    d.rectangle([cx, 400, cx+4, 500], fill=(180, 60, 10, 80))
    d.rectangle([cx+1, 400, cx+3, 500], fill=(220, 100, 20, 60))

# Wall torches
for tx in [150, 400, 650]:
    d.rectangle([tx-2, 50, tx+2, 80], fill=(80, 55, 35))
    d.ellipse([tx-8, 35, tx+8, 55], fill=(255, 180, 50, 180))
    d.ellipse([tx-5, 38, tx+5, 50], fill=(255, 220, 80, 200))

# Chains from ceiling
for cx in [280, 520]:
    for cy in range(0, wall_h, 12):
        d.ellipse([cx-3, cy, cx+3, cy+8], fill=(100, 100, 105))

# Door (bottom center)
door_x = W // 2 - 20
d.rectangle([door_x, H - 40, door_x + 40, H], fill=(110, 75, 40))
d.rectangle([door_x + 2, H - 38, door_x + 38, H - 2], fill=(90, 60, 32))
d.ellipse([door_x + 28, H - 22, door_x + 34, H - 16], fill=(150, 150, 155))

img.save('/Users/hrishikesh/Desktop/The-Hedera-Game/claws-of-hedera-game/assets/objects/interior4.png')
print("✓ interior4.png generated")
