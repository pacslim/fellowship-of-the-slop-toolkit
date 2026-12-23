"""Makes the light WebP copies in images/web. Run it after you add or change a big picture: python make_web_images.py (needs: pip install pillow)
The website works without them, it then shows the JPG. The code in the name belongs to the JPG, so an old copy is never shown."""
import hashlib
from build_site import ROOT
from PIL import Image

OUT = ROOT / "images" / "web"
OUT.mkdir(exist_ok=True)
for f in sorted((ROOT / "images").glob("*.jpg")):
    if f.stat().st_size < 50_000:
        continue
    pic, code = Image.open(f).convert("RGB"), hashlib.sha256(f.read_bytes()).hexdigest()[:8]
    for w in sorted({min(800, pic.width), pic.width}):
        to = OUT / f"{f.stem}-{code}-{w}.webp"
        if to.exists():
            continue
        pic.resize((w, round(pic.height * w / pic.width)), Image.LANCZOS).save(to, "WEBP", quality=80, method=6)
        if to.stat().st_size > f.stat().st_size * .9:
            to.unlink()
