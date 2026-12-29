#!/usr/bin/env python3
"""WSFM Slop Lab: Legs reaction GIF. Local only.
Usage: python3 make_legs_gif.py legs_approves_kewl.gif"""
import math, os, sys
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else "legs_approves_kewl.gif"

# Logical pixel canvas, scaled x4 with nearest neighbour -> 480x480
LW, LH = 120, 120
SCALE = 4
N = 20

def font_path(*names, required=True):
    roots = ("/usr/share/fonts/truetype/dejavu", "/usr/share/fonts/truetype/liberation", "/Library/Fonts", "C:/Windows/Fonts")
    for root in roots:
        for name in names:
            path = os.path.join(root, name)
            if os.path.exists(path):
                return path
    if required:
        raise SystemExit("Need a bold sans font, such as DejaVu Sans.")

SANS = font_path("DejaVuSans-Bold.ttf", "LiberationSans-Bold.ttf", "Arial Bold.ttf", "arialbd.ttf")
MONO = font_path("DejaVuSansMono-Bold.ttf", "LiberationMono-Bold.ttf", "courbd.ttf", required=False) or SANS

# palette
BG = (10, 12, 32)
WALL = (22, 26, 58)
FLOOR = (48, 32, 28)
FLOOR2 = (62, 42, 34)
OUTL = (18, 12, 16)
COAT = (176, 112, 62)
COAT_D = (132, 78, 42)
COAT_L = (214, 150, 88)
MANE = (62, 36, 28)
MANE_L = (96, 56, 38)
MUZZLE = (232, 196, 150)
PINK = (232, 140, 150)
WHITE = (250, 248, 240)
EYE = (20, 16, 22)
HOOF = (40, 28, 26)
CYAN = (70, 240, 255)
AMBER = (255, 196, 64)
MAGENTA = (255, 78, 206)
STAR = (255, 230, 120)
GREEN = (70, 190, 90)
YELLOW = (250, 210, 50)
DESK = (120, 78, 48)
CRT = (30, 36, 48)
SCREEN = (40, 180, 170)

def px(d, x, y, c, w=1, h=1):
    d.rectangle((x, y, x + w - 1, y + h - 1), fill=c)

def draw_star(d, x, y, c, s=1):
    # plus / sparkle
    px(d, x, y - s, c, 1, 2 * s + 1)
    px(d, x - s, y, c, 2 * s + 1, 1)
    if s >= 1:
        px(d, x, y, WHITE)

def background(d, t):
    d.rectangle((0, 0, LW, LH), fill=BG)
    # wall
    d.rectangle((0, 0, LW, 86), fill=WALL)
    # wallpaper dots
    for y in range(6, 84, 8):
        for x in range(4 + (y // 8 % 2) * 4, LW, 8):
            px(d, x, y, (32, 38, 78))
    # floor
    d.rectangle((0, 86, LW, LH), fill=FLOOR)
    for y in range(88, LH, 6):
        d.line((0, y, LW, y), fill=FLOOR2)
    for x in range(0, LW, 10):
        d.line((x, 86, x - 8, LH), fill=(40, 26, 24))
    d.line((0, 86, LW, 86), fill=(90, 64, 40))

    # window with night sky
    d.rectangle((6, 8, 34, 40), fill=(8, 10, 28), outline=(120, 90, 60))
    d.rectangle((7, 9, 33, 39), outline=(180, 140, 80))
    d.line((20, 9, 20, 39), fill=(180, 140, 80))
    d.line((7, 24, 33, 24), fill=(180, 140, 80))
    # moon
    d.ellipse((24, 12, 30, 18), fill=(240, 230, 170))
    px(d, 27, 13, (8, 10, 28), 3, 3)
    # stars in window twinkle
    if int(t * 4) % 2 == 0:
        px(d, 12, 14, WHITE)
        px(d, 16, 30, CYAN)
    else:
        px(d, 14, 18, AMBER)
        px(d, 11, 32, WHITE)

    # CRT on a desk, right side background
    d.rectangle((86, 62, 114, 86), fill=DESK, outline=OUTL)
    d.rectangle((88, 66, 112, 70), fill=(150, 100, 60))
    # monitor
    d.rounded_rectangle((88, 40, 114, 64), radius=2, fill=CRT, outline=(12, 12, 18))
    d.rectangle((91, 43, 111, 59), fill=(12, 40, 46))
    # screen glow lines
    glow = SCREEN if int(t * 6) % 3 else (80, 230, 210)
    d.rectangle((93, 46, 108, 47), fill=glow)
    d.rectangle((93, 50, 104, 51), fill=glow)
    d.rectangle((93, 54, 107, 55), fill=(255, 90, 190))
    # little legs of monitor stand
    px(d, 98, 64, (20, 20, 28), 6, 2)

    # small plant
    d.rectangle((8, 76, 16, 86), fill=(160, 70, 60), outline=OUTL)
    d.polygon([(12, 76), (8, 66), (12, 70)], fill=GREEN)
    d.polygon([(12, 76), (16, 64), (13, 71)], fill=(40, 150, 70))
    d.polygon([(12, 74), (12, 62), (14, 70)], fill=(90, 210, 100))

def horse(d, bob, nod, tail_swing, blink):
    """Side-view horse facing left. bob shifts body, nod shifts head."""
    by = bob  # body vertical offset
    hy = bob + nod  # head vertical offset

    # tail (behind body, right)
    tx = 86
    ty = 58 + by
    d.line((tx, ty, tx + 8 + tail_swing, ty + 10), fill=MANE, width=3)
    d.line((tx + 2, ty + 2, tx + 10 + tail_swing, ty + 16), fill=MANE_L, width=2)
    d.ellipse((tx + 6 + tail_swing, ty + 12, tx + 13 + tail_swing, ty + 20), fill=MANE)

    # legs — four distinct legs with hooves
    # far legs darker
    legs = [
        # (x, top, color, hoof)
        (48, 74 + by, COAT_D, HOOF),  # far hind
        (70, 74 + by, COAT_D, HOOF),  # far front
        (42, 74 + by, COAT, HOOF),    # near hind
        (64, 74 + by, COAT, HOOF),    # near front
    ]
    # draw far first
    for x, top, col, hoof in legs[:2]:
        d.rectangle((x, top, x + 6, 100), fill=col, outline=OUTL)
        d.rectangle((x - 1, 98, x + 7, 103), fill=hoof, outline=OUTL)
    for x, top, col, hoof in legs[2:]:
        d.rectangle((x, top, x + 7, 100), fill=col, outline=OUTL)
        # knee highlight
        px(d, x + 1, top + 8, COAT_L, 2, 3)
        d.rectangle((x - 1, 98, x + 8, 104), fill=hoof, outline=OUTL)

    # body
    d.ellipse((40, 52 + by, 88, 80 + by), fill=COAT, outline=OUTL)
    # belly shade
    d.ellipse((48, 66 + by, 82, 80 + by), fill=COAT_D)
    # back highlight
    d.arc((44, 53 + by, 84, 70 + by), 200, 340, fill=COAT_L)

    # chest
    d.ellipse((36, 54 + by, 56, 78 + by), fill=COAT, outline=OUTL)

    # neck
    neck = [
        (40, 60 + by),
        (34, 40 + hy),
        (46, 36 + hy),
        (54, 56 + by),
    ]
    d.polygon(neck, fill=COAT, outline=OUTL)

    # mane along neck, chunky
    mane = [
        (46, 36 + hy),
        (54, 34 + hy),
        (58, 42 + hy),
        (56, 52 + by),
        (52, 58 + by),
        (50, 48 + hy),
    ]
    d.polygon(mane, fill=MANE, outline=OUTL)
    px(d, 52, 40 + hy, MANE_L, 2, 6)

    # head
    # skull
    d.ellipse((22, 30 + hy, 48, 52 + hy), fill=COAT, outline=OUTL)
    # cheek
    d.ellipse((28, 38 + hy, 46, 52 + hy), fill=COAT_L)

    # ears
    d.polygon([(30, 32 + hy), (28, 20 + hy), (36, 30 + hy)], fill=COAT, outline=OUTL)
    d.polygon([(31, 30 + hy), (30, 23 + hy), (34, 29 + hy)], fill=PINK)
    d.polygon([(38, 31 + hy), (40, 19 + hy), (45, 31 + hy)], fill=COAT_D, outline=OUTL)
    d.polygon([(40, 29 + hy), (41, 22 + hy), (43, 29 + hy)], fill=PINK)

    # forelock
    d.polygon([(34, 30 + hy), (38, 24 + hy), (42, 31 + hy), (36, 33 + hy)], fill=MANE)

    # snout / muzzle sticking left
    d.ellipse((12, 38 + hy, 32, 54 + hy), fill=MUZZLE, outline=OUTL)
    # nostril
    px(d, 16, 44 + hy, (90, 50, 40), 2, 2)
    # mouth smile
    d.arc((16, 44 + hy, 28, 53 + hy), 20, 150, fill=(120, 70, 50))
    # smile curve
    d.line((18, 49 + hy, 24, 50 + hy), fill=(110, 60, 48))

    # eye
    if blink:
        d.line((32, 40 + hy, 38, 40 + hy), fill=EYE, width=1)
    else:
        d.ellipse((31, 36 + hy, 39, 44 + hy), fill=WHITE, outline=OUTL)
        px(d, 34, 38 + hy, EYE, 3, 4)
        px(d, 35, 38 + hy, WHITE)  # sparkle

    # blaze
    d.polygon([(28, 34 + hy), (31, 34 + hy), (29, 42 + hy), (26, 40 + hy)], fill=(236, 220, 190))

def badge(img, pulse):
    d = ImageDraw.Draw(img)
    # top neon badge, wide and readable
    x0, y0, x1, y1 = 22, 18, 458, 92
    glow = (255, 78 + int(30 * pulse), 206)
    d.rounded_rectangle((x0, y0, x1, y1), radius=12, fill=(14, 8, 28), outline=glow, width=4)
    d.rounded_rectangle((x0 + 6, y0 + 6, x1 - 6, y1 - 6), radius=8, outline=CYAN, width=2)
    f1 = ImageFont.truetype(MONO, 30)
    f2 = ImageFont.truetype(SANS, 30)
    d.text((196, 55), "LEGS APPROVES", font=f1, fill=CYAN, anchor="mm")
    d.text((372, 55), "KEWL!", font=f2, fill=AMBER, anchor="mm")

    # bottom hashtag bar
    d.rounded_rectangle((22, 414, 458, 464), radius=10, fill=(8, 8, 22), outline=MAGENTA, width=3)
    f3 = ImageFont.truetype(MONO, 26)
    d.text((240, 439), "#FellowshipOfTheSlop", font=f3, fill=WHITE, anchor="mm")

def sparkles(d, frame):
    spots = [
        (18, 58), (24, 28), (96, 30), (104, 52),
        (14, 78), (108, 78), (70, 24), (50, 22),
    ]
    for i, (x, y) in enumerate(spots):
        phase = (frame + i * 3) % 8
        if phase < 3:
            c = STAR if phase != 1 else WHITE
            s = 2 if phase == 1 else 1
            draw_star(d, x, y, c, s)
        elif phase == 3:
            px(d, x, y, CYAN)

def render_frame(i):
    t = i / N
    # smooth loop
    bob = int(round(math.sin(t * math.tau) * 1.4))
    nod = int(round(math.sin(t * math.tau * 2) * 2.2))
    tail = int(round(math.sin(t * math.tau * 2 + 0.6) * 2))
    blink = (i % N) in (9, 10)
    pulse = 0.5 + 0.5 * math.sin(t * math.tau)

    small = Image.new("RGB", (LW, LH), BG)
    d = ImageDraw.Draw(small)
    background(d, t)
    horse(d, bob, nod, tail, blink)
    sparkles(d, i)

    big = small.resize((LW * SCALE, LH * SCALE), Image.Resampling.NEAREST)
    # draw text at output resolution for crisp glyphs
    badge(big, pulse)

    # CRT scanlines, light
    bd = ImageDraw.Draw(big, "RGBA")
    for y in range(0, 480, 4):
        bd.line((0, y, 480, y), fill=(0, 0, 0, 36))
    # CRT frame
    bd.rounded_rectangle((4, 4, 475, 475), radius=18, outline=(70, 240, 255, 180), width=3)
    bd.rounded_rectangle((10, 10, 469, 469), radius=14, outline=(255, 78, 206, 120), width=2)
    return big

def main():
    frames = [render_frame(i) for i in range(N)]
    frames[0].save(OUT, save_all=True, append_images=frames[1:], duration=80, loop=0)
    preview = OUT.rsplit(".", 1)[0] + "_preview.png"
    frames[2].save(preview)
    print("saved", OUT)

if __name__ == "__main__":
    main()
