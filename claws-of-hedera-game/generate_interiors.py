"""Generate 3 interior background images (800x608) for Houses 1-3."""
from PIL import Image, ImageDraw
import random

def draw_wood_floor(d, W, H, color, color_dark, plank_h=16):
    """Draw wooden plank floor."""
    for y in range(0, H, plank_h):
        for x in range(0, W, 48):
            offset = (y // plank_h % 2) * 24
            px = x + offset
            c = color if (x // 48 + y // plank_h) % 2 == 0 else color_dark
            d.rectangle([px, y, px + 47, y + plank_h - 1], fill=c)
            # Plank edge line
            d.line([px, y, px + 47, y], fill=(c[0]-15, c[1]-15, c[2]-10))
            # Subtle grain
            for gx in range(px + 8, px + 47, 16):
                d.line([gx, y+2, gx+1, y+plank_h-2], fill=(c[0]-8, c[1]-8, c[2]-5))

def draw_bookshelf(d, x, y, w, h, pal):
    """Draw a bookshelf with colored books."""
    # Frame
    d.rectangle([x, y, x+w, y+h], fill=pal['wood_dark'])
    d.rectangle([x+2, y+2, x+w-2, y+h-2], fill=pal['wood'])
    # Shelves (3 rows)
    shelf_h = h // 4
    for i in range(1, 4):
        sy = y + i * shelf_h
        d.rectangle([x+2, sy-2, x+w-2, sy+2], fill=pal['wood_dark'])
    # Books on each shelf
    book_colors = [(180,50,50), (50,100,180), (50,150,80), (180,140,50),
                   (150,50,150), (80,60,40), (200,100,60), (60,140,140)]
    random.seed(x + y)
    for i in range(3):
        sy = y + i * shelf_h + 6
        bx = x + 6
        while bx < x + w - 10:
            bw = random.randint(4, 8)
            bh = shelf_h - 10
            bc = random.choice(book_colors)
            d.rectangle([bx, sy, bx+bw, sy+bh], fill=bc)
            d.line([bx+1, sy+1, bx+1, sy+bh-1], fill=(min(bc[0]+30,255), min(bc[1]+30,255), min(bc[2]+30,255)))
            bx += bw + 2

def draw_table(d, x, y, w, h, pal):
    """Draw a wooden table top-down view."""
    # Table top
    d.rectangle([x, y, x+w, y+h], fill=pal['table'])
    d.rectangle([x+1, y+1, x+w-1, y+1], fill=pal['table_light'])
    d.rectangle([x+1, y+h-1, x+w-1, y+h-1], fill=pal['wood_dark'])
    # Legs
    for lx, ly in [(x+4, y+h), (x+w-4, y+h), (x+4, y+h), (x+w-4, y+h)]:
        d.rectangle([lx-2, ly, lx+2, ly+8], fill=pal['wood_dark'])

def draw_chair(d, x, y, pal, facing='down'):
    """Draw a small chair."""
    d.rectangle([x-5, y-5, x+5, y+5], fill=pal['wood'])
    d.rectangle([x-4, y-4, x+4, y+4], fill=pal['chair_seat'])
    if facing == 'up':
        d.rectangle([x-5, y+5, x+5, y+10], fill=pal['wood_dark'])
    else:
        d.rectangle([x-5, y-10, x+5, y-5], fill=pal['wood_dark'])

def draw_cabinet(d, x, y, w, h, pal):
    """Draw a cabinet/counter."""
    d.rectangle([x, y, x+w, y+h], fill=pal['wood'])
    d.rectangle([x+1, y+1, x+w-1, y+1], fill=pal['table_light'])
    # Doors
    dw = (w - 8) // 2
    d.rectangle([x+3, y+4, x+3+dw, y+h-3], fill=pal['wood_dark'])
    d.rectangle([x+5+dw, y+4, x+5+2*dw, y+h-3], fill=pal['wood_dark'])
    # Knobs
    d.ellipse([x+3+dw-4, y+h//2-2, x+3+dw-1, y+h//2+1], fill=pal['metal'])
    d.ellipse([x+5+dw+1, y+h//2-2, x+5+dw+4, y+h//2+1], fill=pal['metal'])

def draw_bed(d, x, y, w, h, pal):
    """Draw a bed top-down."""
    # Frame
    d.rectangle([x, y, x+w, y+h], fill=pal['wood_dark'])
    # Mattress
    d.rectangle([x+3, y+3, x+w-3, y+h-3], fill=pal['bed_sheet'])
    # Pillow
    d.rectangle([x+6, y+6, x+w-6, y+20], fill=pal['pillow'])
    d.rectangle([x+8, y+8, x+w-8, y+18], fill=(min(pal['pillow'][0]+20,255), min(pal['pillow'][1]+20,255), min(pal['pillow'][2]+20,255)))
    # Blanket fold
    d.line([x+3, y+h//2, x+w-3, y+h//2], fill=(pal['bed_sheet'][0]-20, pal['bed_sheet'][1]-20, pal['bed_sheet'][2]-20))

def draw_potion(d, x, y, color):
    """Draw a small potion bottle."""
    d.rectangle([x-2, y-8, x+2, y-4], fill=(200, 200, 220))  # neck
    d.rectangle([x-1, y-10, x+1, y-8], fill=(150, 150, 170))  # cork
    d.ellipse([x-5, y-5, x+5, y+5], fill=color)
    d.ellipse([x-3, y-4, x-1, y-1], fill=(min(color[0]+60,255), min(color[1]+60,255), min(color[2]+60,255)))

def draw_wall_panel(d, x, y, w, h, pal):
    """Draw dark wall panels with trim."""
    d.rectangle([x, y, x+w, y+h], fill=pal['wall'])
    # Wainscoting (bottom trim)
    d.rectangle([x, y+h-20, x+w, y+h], fill=pal['wall_trim'])
    d.line([x, y+h-20, x+w, y+h-20], fill=pal['wall_trim_dark'])
    # Top trim
    d.rectangle([x, y, x+w, y+4], fill=pal['wall_trim'])
    # Panel frames
    panel_w = w // 3
    for i in range(3):
        px = x + i * panel_w + 8
        d.rectangle([px, y+10, px+panel_w-16, y+h-28], fill=pal['wall_dark'])
        d.rectangle([px+2, y+12, px+panel_w-18, y+h-30], fill=pal['wall'])

def draw_lantern(d, x, y):
    """Draw a wall lantern."""
    d.rectangle([x-2, y-6, x+2, y], fill=(80, 60, 40))
    d.ellipse([x-5, y-2, x+5, y+8], fill=(255, 220, 100, 180))
    d.ellipse([x-3, y, x+3, y+6], fill=(255, 240, 160, 220))

def draw_rug(d, x, y, w, h, color, border_color):
    """Draw a decorative rug."""
    d.rectangle([x, y, x+w, y+h], fill=color)
    d.rectangle([x+2, y+2, x+w-2, y+h-2], fill=border_color)
    d.rectangle([x+6, y+6, x+w-6, y+h-6], fill=color)
    # Center pattern
    cx, cy = x + w//2, y + h//2
    d.rectangle([cx-8, cy-8, cx+8, cy+8], fill=border_color)
    d.rectangle([cx-4, cy-4, cx+4, cy+4], fill=color)

def draw_barrel(d, x, y, pal):
    """Draw a barrel."""
    d.ellipse([x-10, y-14, x+10, y+14], fill=pal['wood'])
    d.line([x-10, y-4, x+10, y-4], fill=pal['metal'])
    d.line([x-10, y+4, x+10, y+4], fill=pal['metal'])
    d.ellipse([x-8, y-14, x+8, y-10], fill=pal['wood_dark'])


def generate_interior(pal, filename, room_type='house1'):
    W, H = 800, 608
    img = Image.new('RGBA', (W, H), (0, 0, 0, 255))
    d = ImageDraw.Draw(img)

    wall_h = 160  # Wall height from top

    # === FLOOR ===
    draw_wood_floor(d, W, H, pal['floor'], pal['floor_dark'], plank_h=20)

    # === WALLS (top portion) ===
    draw_wall_panel(d, 0, 0, W, wall_h, pal)

    # === WALL BORDER ===
    d.rectangle([0, 0, W, 4], fill=pal['wall_trim_dark'])
    d.rectangle([0, 0, 4, H], fill=pal['wall_trim_dark'])
    d.rectangle([W-4, 0, W, H], fill=pal['wall_trim_dark'])
    d.rectangle([0, H-4, W, H], fill=pal['wall_trim_dark'])

    if room_type == 'house1':
        # Agent House — cozy study/meeting room
        # Bookshelf left wall
        draw_bookshelf(d, 20, 20, 80, wall_h - 30, pal)
        draw_bookshelf(d, 110, 20, 80, wall_h - 30, pal)

        # Large cabinet center-top
        draw_cabinet(d, 300, wall_h - 50, 200, 50, pal)
        # Potion on cabinet
        draw_potion(d, 370, wall_h - 55, (200, 50, 50))
        draw_potion(d, 430, wall_h - 55, (50, 150, 200))

        # Picture frames on wall
        for fx in [260, 400, 540]:
            d.rectangle([fx, 40, fx+60, 80], fill=pal['wood_dark'])
            d.rectangle([fx+3, 43, fx+57, 77], fill=(60, 80, 60))
            d.rectangle([fx+6, 46, fx+54, 74], fill=(80, 110, 80))

        # Bed right side
        draw_bed(d, 640, wall_h + 20, 120, 160, pal)

        # Table with chairs (center-left)
        draw_table(d, 100, 300, 200, 100, pal)
        draw_chair(d, 140, 280, pal, 'down')
        draw_chair(d, 220, 280, pal, 'down')
        draw_chair(d, 140, 420, pal, 'up')
        draw_chair(d, 220, 420, pal, 'up')
        draw_chair(d, 80, 350, pal, 'down')
        draw_chair(d, 320, 350, pal, 'down')

        # Items on table
        for tx in range(130, 280, 30):
            shape = random.choice(['plate', 'cup'])
            if shape == 'plate':
                d.ellipse([tx-6, 330, tx+6, 340], fill=pal['metal'])
            else:
                d.rectangle([tx-3, 335, tx+3, 342], fill=pal['metal'])
                d.rectangle([tx-2, 333, tx+4, 336], fill=(160, 180, 200))

        # Rug under table
        draw_rug(d, 80, 280, 260, 160, pal['rug'], pal['rug_border'])

        # Barrels bottom right
        draw_barrel(d, 680, 480, pal)
        draw_barrel(d, 720, 490, pal)

        # Lanterns on wall
        for lx in [200, 500, 700]:
            draw_lantern(d, lx, wall_h - 10)

    elif room_type == 'house2':
        # Claws of Hedera — tech lab / workshop
        # Server rack left
        for sy in range(30, wall_h - 20, 30):
            d.rectangle([20, sy, 90, sy+25], fill=(30, 35, 50))
            d.rectangle([22, sy+2, 88, sy+23], fill=(20, 25, 40))
            for lx in range(26, 85, 10):
                led_c = random.choice([(50, 255, 50), (50, 150, 255), (255, 200, 50)])
                d.rectangle([lx, sy+8, lx+4, sy+12], fill=led_c)

        # Monitor/terminal center wall
        d.rectangle([280, 30, 520, 140], fill=(25, 25, 35))
        d.rectangle([285, 35, 515, 135], fill=(15, 40, 30))
        # Screen text lines
        for ly in range(45, 130, 12):
            lw = random.randint(80, 200)
            d.rectangle([295, ly, 295+lw, ly+8], fill=(0, 200, 0, 80))
        # Monitor stand
        d.rectangle([380, 140, 420, 155], fill=(40, 40, 50))

        # Desk under monitor
        draw_cabinet(d, 250, wall_h - 10, 300, 40, pal)

        # Work tables
        draw_table(d, 100, 300, 250, 80, pal)
        draw_table(d, 450, 300, 250, 80, pal)

        # Cables on floor (decorative lines)
        d.line([90, wall_h, 90, 300], fill=(60, 60, 80), width=2)
        d.line([90, 300, 200, 300], fill=(60, 60, 80), width=2)

        # Rug
        draw_rug(d, 300, 350, 200, 120, pal['rug'], pal['rug_border'])

        # Chairs
        for cx in [150, 250, 500, 600]:
            draw_chair(d, cx, 400, pal, 'up')

        # Bookshelf right wall
        draw_bookshelf(d, 680, 20, 100, wall_h - 30, pal)

        # Lanterns
        for lx in [150, 400, 650]:
            draw_lantern(d, lx, wall_h - 10)

    elif room_type == 'house3':
        # House of Claws — marketplace/tavern
        # Bar/counter top wall
        d.rectangle([150, wall_h - 60, 650, wall_h], fill=pal['wood_dark'])
        d.rectangle([152, wall_h - 58, 648, wall_h - 2], fill=pal['table'])
        d.rectangle([152, wall_h - 60, 648, wall_h - 55], fill=pal['table_light'])
        # Items on counter
        for cx in range(180, 630, 50):
            shape = random.choice(['bottle', 'mug', 'scroll'])
            if shape == 'bottle':
                bc = random.choice([(180,50,50), (50,120,50), (50,50,150)])
                draw_potion(d, cx, wall_h - 62, bc)
            elif shape == 'mug':
                d.rectangle([cx-4, wall_h-68, cx+4, wall_h-58], fill=pal['metal'])
            else:
                d.rectangle([cx-8, wall_h-65, cx+8, wall_h-58], fill=(220, 210, 180))

        # Shelves behind bar
        for sy in [20, 60, 100]:
            d.rectangle([180, sy, 620, sy+30], fill=pal['wood_dark'])
            d.rectangle([182, sy+2, 618, sy+28], fill=pal['wood'])
            for bx in range(190, 610, 35):
                bc = random.choice([(160,40,40), (40,100,160), (40,130,60), (160,120,40)])
                d.rectangle([bx, sy+5, bx+12, sy+25], fill=bc)

        # Round table center
        cx, cy = 400, 360
        d.ellipse([cx-80, cy-60, cx+80, cy+60], fill=pal['table'])
        d.ellipse([cx-75, cy-55, cx+75, cy+55], fill=pal['table_light'])
        d.ellipse([cx-10, cy-8, cx+10, cy+8], fill=pal['wood_dark'])

        # Chairs around round table
        for angle_i in range(6):
            import math
            a = angle_i * math.pi / 3
            chx = int(cx + 100 * math.cos(a))
            chy = int(cy + 75 * math.sin(a))
            draw_chair(d, chx, chy, pal, 'down' if chy < cy else 'up')

        # Side tables
        draw_table(d, 30, 250, 100, 60, pal)
        draw_table(d, 670, 250, 100, 60, pal)

        # Rug
        draw_rug(d, 300, 280, 200, 160, pal['rug'], pal['rug_border'])

        # Barrels left
        draw_barrel(d, 50, 480, pal)
        draw_barrel(d, 90, 490, pal)

        # Lanterns
        for lx in [100, 300, 500, 700]:
            draw_lantern(d, lx, wall_h - 10)

    # === DOOR (bottom center) ===
    door_x = W // 2 - 20
    d.rectangle([door_x, H - 40, door_x + 40, H], fill=pal['door'])
    d.rectangle([door_x + 2, H - 38, door_x + 38, H - 2], fill=pal['door_dark'])
    d.ellipse([door_x + 28, H - 22, door_x + 34, H - 16], fill=pal['metal'])

    img.save(filename)
    print(f"  ✓ {filename}")


# === PALETTES ===

pal_house1 = {
    'floor': (110, 78, 52), 'floor_dark': (95, 66, 44),
    'wall': (55, 42, 32), 'wall_dark': (42, 32, 24),
    'wall_trim': (80, 58, 40), 'wall_trim_dark': (35, 25, 18),
    'wood': (120, 85, 55), 'wood_dark': (80, 56, 36),
    'table': (140, 100, 65), 'table_light': (160, 118, 78),
    'chair_seat': (130, 75, 45),
    'metal': (150, 160, 175),
    'bed_sheet': (200, 195, 160), 'pillow': (220, 215, 195),
    'rug': (140, 50, 50), 'rug_border': (180, 140, 60),
    'door': (160, 110, 50), 'door_dark': (130, 85, 38),
}

pal_house2 = {
    'floor': (70, 65, 80), 'floor_dark': (58, 54, 70),
    'wall': (35, 38, 55), 'wall_dark': (25, 28, 42),
    'wall_trim': (55, 50, 70), 'wall_trim_dark': (20, 22, 35),
    'wood': (80, 70, 90), 'wood_dark': (55, 48, 65),
    'table': (90, 80, 100), 'table_light': (110, 100, 120),
    'chair_seat': (70, 65, 85),
    'metal': (130, 150, 180),
    'bed_sheet': (140, 160, 200), 'pillow': (170, 185, 220),
    'rug': (40, 60, 120), 'rug_border': (60, 90, 160),
    'door': (60, 100, 150), 'door_dark': (45, 75, 120),
}

pal_house3 = {
    'floor': (100, 72, 55), 'floor_dark': (85, 60, 45),
    'wall': (50, 35, 55), 'wall_dark': (38, 26, 42),
    'wall_trim': (70, 48, 65), 'wall_trim_dark': (30, 20, 32),
    'wood': (110, 78, 50), 'wood_dark': (75, 52, 32),
    'table': (130, 95, 60), 'table_light': (150, 112, 75),
    'chair_seat': (120, 70, 50),
    'metal': (145, 155, 165),
    'bed_sheet': (180, 160, 200), 'pillow': (200, 185, 220),
    'rug': (100, 40, 100), 'rug_border': (160, 100, 60),
    'door': (140, 90, 45), 'door_dark': (110, 70, 32),
}

random.seed(42)
out = '/Users/hrishikesh/Desktop/The-Hedera-Game/claws-of-hedera-game/assets/objects'
print("Generating 3 interior backgrounds (800x608)...")
generate_interior(pal_house1, f'{out}/interior1.png', 'house1')
random.seed(43)
generate_interior(pal_house2, f'{out}/interior2.png', 'house2')
random.seed(44)
generate_interior(pal_house3, f'{out}/interior3.png', 'house3')
print("Done!")
