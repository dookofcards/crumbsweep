"""Regenerates the whitelist/greylist toolbar icons from the default cookie icons.

Usage: python tools/make-list-icons.py   (needs Pillow)
Hue-shifts the orange cookie: white = green, grey = yellow. Alpha is kept.
"""
import colorsys
from pathlib import Path
from PIL import Image

ICONS = Path(__file__).resolve().parent.parent / "src" / "icons"
# name -> (target hue in degrees, saturation multiplier, value multiplier)
VARIANTS = {"white": (125, 0.95, 0.95), "grey": (52, 1.0, 1.08)}


def recolor(img, hue, sat_mul, val_mul):
    out = img.convert("RGBA")
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if s < 0.12:  # keep white/near-grey pixels (crumb highlights) as is
                continue
            # Preserve the cookie's internal hue spread (dough vs. chips vs. rim).
            h2 = (hue / 360 + (h - 32 / 360)) % 1.0
            r2, g2, b2 = colorsys.hsv_to_rgb(h2, min(1, s * sat_mul), min(1, v * val_mul))
            px[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)
    return out


for size in (16, 32, 48, 128):
    base = Image.open(ICONS / f"icon{size}.png")
    for name, (hue, sm, vm) in VARIANTS.items():
        recolor(base, hue, sm, vm).save(ICONS / f"icon-{name}-{size}.png")
