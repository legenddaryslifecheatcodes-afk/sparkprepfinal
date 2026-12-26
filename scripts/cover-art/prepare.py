"""Turns the source pictures into the files the Cover Studio serves.

    python3 scripts/cover-art/prepare.py SOURCE_DIR ORIGINALS_DIR [name ...]

Writes public/cover-art/<name>.webp (print size) and public/cover-art/small/<name>.webp (template picker).
Where every picture comes from, and its licence, is in sources.json next to this file.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

Image.MAX_IMAGE_PIXELS = None
HERE = Path(__file__).parent
OUT = HERE.parents[1] / "public" / "cover-art"
MAX_H = {"front": 3000, "wrap": 2880}
MAX_W = {"front": 2400, "wrap": 3840}   # enough for 200+ dots an inch on the biggest common book, 8.5 x 11


def duo(im, dark, light, mid=None):
    return ImageOps.colorize(ImageOps.autocontrast(im.convert("L"), cutoff=(1, 1)), dark, light, mid=mid)


def make(name, s, src, orig):
    p = orig / f"{name}.png" if s["from"] == "original" else src / f"{s['file']}.jpg"
    im = Image.open(p).convert("RGB")
    if s.get("crop"):
        l, t, r, b = s["crop"]; w, h = im.size
        im = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    k = min(1, MAX_H[s["for"]] / im.height, 1e9)
    if im.width * k > MAX_W["wrap"]: k = MAX_W["wrap"] / im.width
    if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    if s["for"] == "front" and im.width > MAX_W["front"]:
        x = min(max(0, int(im.width * s.get("fx", .5) - MAX_W["front"] / 2)), im.width - MAX_W["front"]); im = im.crop((x, 0, x + MAX_W["front"], im.height))
    for cx, cy, rx, ry in s.get("patch", []):  # paint printed captions over with the paper's own colour
        w, h = im.size; m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).ellipse([int((cx - rx) * w), int((cy - ry) * h), int((cx + rx) * w), int((cy + ry) * h)], fill=255)
        tone = np.median(np.asarray(im)[: h // 25, : w // 12].reshape(-1, 3), 0).astype(int)
        im.paste(Image.new("RGB", (w, h), tuple(tone)), (0, 0), m.filter(ImageFilter.GaussianBlur(w // 60)))
    if s.get("heal"):  # paint shop names and maker's logos out of a photo (a cover must not carry someone else's brand)
        import cv2
        w, h = im.size; m = np.zeros((h, w), np.uint8)
        for cx, cy, rx, ry in s["heal"]: cv2.ellipse(m, (int(cx * w), int(cy * h)), (int(rx * w), int(ry * h)), 0, 0, 360, 255, -1)
        im = Image.fromarray(cv2.inpaint(np.asarray(im), m, 9, cv2.INPAINT_TELEA))
    if s.get("duo"): im = duo(im, *s["duo"])
    if s.get("bright"): im = ImageEnhance.Brightness(im).enhance(s["bright"])
    if s.get("contrast"): im = ImageEnhance.Contrast(im).enhance(s["contrast"])
    if s.get("color") is not None: im = ImageEnhance.Color(im).enhance(s["color"])
    (OUT / "small").mkdir(parents=True, exist_ok=True)
    im.save(OUT / f"{name}.webp", quality=s.get("q", 80), method=4)
    sm = im.copy(); sm.thumbnail((900, 560), Image.LANCZOS); sm.save(OUT / "small" / f"{name}.webp", quality=76, method=4)
    return f"{name} {im.size[0]}x{im.size[1]} {(OUT / f'{name}.webp').stat().st_size // 1024} KB"


if __name__ == "__main__":
    src, orig = Path(sys.argv[1]), Path(sys.argv[2]); S = json.loads((HERE / "sources.json").read_text())
    for n in sys.argv[3:] or S:
        try: print(make(n, S[n], src, orig), flush=True)
        except FileNotFoundError: print("MISSING", n, flush=True)
