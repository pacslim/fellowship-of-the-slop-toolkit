#!/usr/bin/env python3
"""WSFM Slop Lab: STV schedule card. Local only, zero API cost.
Usage: python3 make_schedule_card.py stv_schedule_card_dec27_jan09.png"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np, os, sys

W, H = 1200, 1500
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

NAVY = (6, 10, 28)
CYAN = (64, 240, 255)
AMBER = (255, 190, 60)
MAGENTA = (255, 70, 200)
WHITE = (240, 246, 255)
DIM = (150, 170, 210)

LEFT = [
    ("DEC 27", "NO ELEPHANTS", "12:00 CET"),
    ("DEC 28", "Dear Site", "12:00 CET"),
    ("DEC 29", "Just One More", "12:00 CET"),
    ("DEC 30", "Ready Slopper One", "12:00 CET"),
    ("DEC 31", "Press Start", "18:00 CET"),
    ("JAN 01", "Nieuwjaarsduik", "12:00 CET"),
    ("JAN 02", "Who Ate the Art?", "12:00 CET"),
]
RIGHT = [
    ("JAN 03", "Autoplay", "12:00 CET"),
    ("JAN 04", "Six... Seven", "17:00 CET"),
    ("JAN 05", "WEIRD NEWZ: The Fridge Cooks", "17:00 CET"),
    ("JAN 06", "WEIRD NEWZ: The Shampoo Drone", "17:00 CET"),
    ("JAN 07", "The Little Cloud", "17:00 CET"),
    ("JAN 08", "The Lore So Far, Pt. 1", "17:00 CET"),
    ("JAN 09", "The Lore So Far, Pt. 2: Duck Lab", "17:00 CET"),
]

def font(path, size):
    return ImageFont.truetype(path, size)

def text_size(draw, text, fnt):
    b = draw.textbbox((0, 0), text, font=fnt)
    return b[2] - b[0], b[3] - b[1], b

def fit_font(draw, text, path, max_w, start, minimum=18):
    size = start
    while size > minimum:
        f = font(path, size)
        w, _, _ = text_size(draw, text, f)
        if w <= max_w:
            return f
        size -= 1
    return font(path, minimum)

def glow_text(base, xy, text, fnt, fill, glow, anchor="lt", radius=6):
    layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text(xy, text, font=fnt, fill=glow + (180,), anchor=anchor)
    layer = layer.filter(ImageFilter.GaussianBlur(radius))
    base.alpha_composite(layer)
    d2 = ImageDraw.Draw(base)
    d2.text(xy, text, font=fnt, fill=fill, anchor=anchor)

def main():
    img = Image.new("RGBA", (W, H), NAVY + (255,))
    # subtle vertical phosphor gradient
    arr = np.zeros((H, W, 4), dtype=np.uint8)
    for y in range(H):
        t = y / H
        arr[y, :, 0] = int(5 + 8 * (1 - t))
        arr[y, :, 1] = int(10 + 14 * (1 - abs(t - 0.35)))
        arr[y, :, 2] = int(28 + 22 * (1 - t))
        arr[y, :, 3] = 255
    img = Image.fromarray(arr, "RGBA")
    draw = ImageDraw.Draw(img)

    # CRT vignette via radial darkening
    yy, xx = np.mgrid[0:H, 0:W]
    cx, cy = W / 2, H / 2
    r = np.sqrt(((xx - cx) / (W * 0.62)) ** 2 + ((yy - cy) / (H * 0.62)) ** 2)
    vig = np.clip((r - 0.72) / 0.55, 0, 1)
    base = np.array(img).astype(np.float32)
    base[:, :, :3] *= (1 - 0.55 * vig)[:, :, None]
    img = Image.fromarray(base.astype(np.uint8), "RGBA")
    draw = ImageDraw.Draw(img)

    # outer TV bezel
    draw.rounded_rectangle((18, 18, W - 18, H - 18), radius=36, outline=(40, 48, 78), width=10)
    draw.rounded_rectangle((32, 32, W - 32, H - 32), radius=28, outline=CYAN, width=3)
    draw.rounded_rectangle((40, 40, W - 40, H - 40), radius=22, outline=MAGENTA, width=2)

    # header panel
    draw.rounded_rectangle((58, 58, W - 58, 330), radius=16, fill=(8, 16, 42, 230), outline=AMBER, width=3)

    glow_text(img, (W // 2, 128), "STV — NOW PLAYING", font(SANS, 72), WHITE, CYAN, anchor="mt", radius=8)
    glow_text(img, (W // 2, 216), "DEC 27, 2026 – JAN 9, 2027", font(MONO, 36), AMBER, AMBER, anchor="mt", radius=5)
    glow_text(img, (W // 2, 272), "#FellowshipOfTheSlop", font(SANS, 34), MAGENTA, MAGENTA, anchor="mt", radius=5)

    # VHS REC / SP badge
    badge = (78, 72, 268, 118)
    draw.rounded_rectangle(badge, radius=8, fill=(20, 6, 16), outline=(255, 60, 70), width=2)
    draw.ellipse((92, 84, 114, 106), fill=(255, 40, 50))
    draw.text((124, 95), "REC  SP", font=font(MONO, 24), fill=(255, 90, 90), anchor="lm")

    # timestamp badge
    ts = (W - 330, 72, W - 78, 118)
    draw.rounded_rectangle(ts, radius=8, fill=(6, 18, 28), outline=CYAN, width=2)
    draw.text(((ts[0] + ts[2]) // 2, 103), "TV GUIDE", font=font(MONO, 24), fill=CYAN, anchor="mm")

    # column geometry
    top = 356
    bottom = 1396
    gap = 22
    left_x = 58
    col_w = (W - 116 - gap) // 2
    right_x = left_x + col_w + gap
    n = 7
    row_gap = 12
    row_h = (bottom - top - row_gap * (n - 1)) // n

    def draw_column(x, items, accent):
        for i, (date, title, time) in enumerate(items):
            y = top + i * (row_h + row_gap)
            draw.rounded_rectangle((x, y, x + col_w, y + row_h), radius=12, fill=(10, 18, 46, 235), outline=accent, width=3)
            # inner hairline
            draw.rounded_rectangle((x + 6, y + 6, x + col_w - 6, y + row_h - 6), radius=8, outline=(accent[0] // 3, accent[1] // 3, accent[2] // 3), width=1)

            # date chip
            chip_w = 132
            chip = (x + 16, y + 16, x + 16 + chip_w, y + 58)
            draw.rounded_rectangle(chip, radius=8, fill=(4, 10, 24), outline=AMBER, width=2)
            draw.text(((chip[0] + chip[2]) // 2, (chip[1] + chip[3]) // 2), date, font=font(MONO, 24), fill=AMBER, anchor="mm")

            # time chip right
            tw = 168
            tchip = (x + col_w - 16 - tw, y + 16, x + col_w - 16, y + 58)
            draw.rounded_rectangle(tchip, radius=8, fill=(4, 10, 24), outline=CYAN, width=2)
            draw.text(((tchip[0] + tchip[2]) // 2, (tchip[1] + tchip[3]) // 2), time, font=font(MONO, 22), fill=CYAN, anchor="mm")

            # title
            max_tw = col_w - 40
            fnt = fit_font(draw, title, SANS, max_tw, 34, 22)
            # vertically place title in lower portion of row
            ty = y + 78
            draw.text((x + 20, ty), title, font=fnt, fill=WHITE, anchor="lt")

    draw_column(left_x, LEFT, CYAN)
    draw_column(right_x, RIGHT, MAGENTA)

    # footer
    draw.line((70, 1418, W - 70, 1418), fill=AMBER, width=2)
    foot = "Started by Milscap, made by the Fellowship of the Slop."
    draw.text((W // 2, 1450), foot, font=font(SANS, 26), fill=DIM, anchor="mm")

    # scanlines
    px = np.array(img).astype(np.int16)
    for y in range(0, H, 4):
        px[y, :, :3] = np.clip(px[y, :, :3] - 18, 0, 255)
    # faint chroma fringe
    img = Image.fromarray(px.astype(np.uint8), "RGBA")

    out = sys.argv[1] if len(sys.argv) > 1 else "stv_schedule_card_dec27_jan09.png"
    img.convert("RGB").save(out, "PNG", optimize=True)
    print(out, img.size)

if __name__ == "__main__":
    main()
