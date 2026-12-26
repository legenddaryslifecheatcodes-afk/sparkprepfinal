"""Original cover art drawn by code, owned by SparkPrep. Each function returns a PIL image.

    python3 scripts/cover-art/originals.py OUT_DIR [name ...]
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops

W, H = 3740, 2833          # a whole wrap: back, spine and front
FW, FH = 2220, 3210        # a front cover on its own


def rng(seed): return np.random.default_rng(seed)
def hexc(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def ramp(w, h, stops, horizontal=False):
    n = w if horizontal else h
    t = np.linspace(0, 1, n)
    xs = [s[0] for s in stops]
    cols = np.stack([np.interp(t, xs, [hexc(s[1])[c] for s in stops]) for c in range(3)], -1)
    return np.repeat(cols[None], h, 0) if horizontal else np.repeat(cols[:, None], w, 1)


def fbm(w, h, scale, seed, octaves=5, stretch=1.0):
    """Soft cloudy noise, 0..1."""
    r = rng(seed)
    out = np.zeros((h, w)); amp, tot = 1.0, 0.0
    for o in range(octaves):
        gw, gh = max(2, int(w / scale * 2 ** o / stretch) + 2), max(2, int(h / scale * 2 ** o) + 2)
        g = Image.fromarray((r.random((gh, gw)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += np.asarray(g, float) / 255 * amp; tot += amp; amp *= 0.5
    out /= tot
    return (out - out.min()) / (np.ptp(out) + 1e-9)


def ridge(w, base, height, rough, seed):
    r = rng(seed); y = np.zeros(w); x = np.arange(w); amp = 1.0; f = rough
    for o in range(8):
        n = int(f) + 3
        y += np.interp(x, np.linspace(0, w, n), r.random(n) - 0.5) * amp; amp *= 0.5; f *= 2.1
    return base + y / (np.abs(y).max() + 1e-9) * height


def fin(a, grain=5, seed=1):
    a = np.asarray(a, float)
    if grain: a = a + rng(seed).normal(0, grain, a.shape[:2])[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def disc(w, h, cx, cy, r, soft=2.0):
    y, x = np.ogrid[:h, :w]
    return np.clip((r - np.hypot(x - cx, y - cy)) / soft + 0.5, 0, 1)


def glow(w, h, cx, cy, r, p=2.0):
    y, x = np.ogrid[:h, :w]
    return 1 / (1 + (np.hypot(x - cx, y - cy) / r) ** p)


def mix(a, col, m): return a * (1 - m[..., None]) + (hexc(col) if isinstance(col, str) else col) * m[..., None]


def peaks(sky, sun, layers, seed, sunpos=(0.74, 0.44), sunr=0.055, w=W, h=H, grain=4):
    a = ramp(w, h, sky)
    cx, cy = w * sunpos[0], h * sunpos[1]
    a = mix(a, sun, glow(w, h, cx, cy, h * 0.16, 1.7) * 0.75)
    if sunr: a = mix(a, "#FFFFFF" if sum(hexc(sun)) > 600 else sun, disc(w, h, cx, cy, h * sunr))
    yy = np.arange(h)[:, None]
    n = len(layers)
    for i, col in enumerate(layers):
        t = i / max(1, n - 1)
        r = ridge(w, h * (0.5 + 0.42 * t), h * (0.15 - 0.045 * t), 3 + i * 1.5, seed + i)
        m = np.clip(yy - r[None], 0, 1)
        depth = np.clip((yy - r[None]) / (h * 0.26), 0, 1)
        haze = layers[max(0, i - 1)] if i else sky[-1][1]
        c = hexc(col)[None, None] * (1 - depth[..., None] * 0.5) + hexc(haze)[None, None] * (depth[..., None] * 0.5)
        a = a * (1 - m[..., None]) + c * m[..., None]
    return a, grain


def peaks_dawn():
    a, g = peaks([(0, "#1F2A56"), (0.28, "#6B4E86"), (0.46, "#E58A6E"), (0.6, "#FFD49A")], "#FFE9B8",
                 ["#C98A86", "#94698A", "#5F4C7C", "#37365F", "#171C3B"], 11, sunr=0)
    return fin(a, g)


def peaks_teal():
    a, g = peaks([(0, "#F3E7CF"), (0.5, "#F6D8A8"), (0.62, "#F2B880")], "#F26B3A",
                 ["#8FB3A8", "#5E938E", "#357276", "#1C4F58", "#0C2F38"], 41, sunpos=(0.76, 0.33), sunr=0.09)
    return fin(a, g)


def mesa():
    a = ramp(W, H, [(0, "#2B1B3D"), (0.3, "#8E2F45"), (0.52, "#E8613C"), (0.7, "#FBB25A"), (1, "#FBB25A")])
    a = mix(a, "#FFE3A1", glow(W, H, W * 0.75, H * 0.52, H * 0.2, 1.8) * 0.8)
    a = mix(a, "#FFF3CE", disc(W, H, W * 0.75, H * 0.52, H * 0.1))
    im = fin(a, 0); d = ImageDraw.Draw(im); r = rng(8)
    def butte(cx, top, bw, tw, base, col):
        pts = [(cx - bw, base)]
        for k, (x, y) in enumerate([(-tw * 1.25, top + (base - top) * 0.45), (-tw, top + (base - top) * 0.4), (-tw * 0.96, top), (tw * 0.9, top + 12), (tw, top + (base - top) * 0.42), (tw * 1.3, top + (base - top) * 0.47)]):
            pts.append((cx + x, y))
        d.polygon(pts + [(cx + bw, base)], fill=col)
    butte(W * 0.12, H * 0.5, 620, 260, H * 0.79, "#9A3B3F"); butte(W * 0.42, H * 0.56, 420, 130, H * 0.79, "#A8453F")
    butte(W * 0.93, H * 0.49, 520, 210, H * 0.79, "#8C343D")
    butte(W * 0.3, H * 0.6, 700, 330, H * 0.86, "#6B2335"); butte(W * 0.62, H * 0.66, 380, 90, H * 0.86, "#6B2335")
    for base, rough, seed, col in [(0.8, 5, 3, "#6B2335"), (0.86, 7, 4, "#43162A"), (0.92, 9, 5, "#1D0B1A")]:
        y = ridge(W, H * base, H * 0.012, rough, seed); d.polygon([(0, H)] + list(zip(range(0, W, 6), y[::6])) + [(W, H)], fill=col)
    def cactus(x, y, s, col="#1D0B1A"):
        w = 26 * s
        d.rounded_rectangle([x - w, y - 330 * s, x + w, y + 60], w, fill=col)
        for sx, t, l in [(-1, 150, 110), (1, 200, 130)]:
            d.rounded_rectangle([min(x, x + sx * 105 * s) , y - t * s - w * .8, max(x, x + sx * 105 * s), y - t * s + w * .8], w * .8, fill=col)
            d.rounded_rectangle([x + sx * 105 * s - w * .8, y - (t + l) * s, x + sx * 105 * s + w * .8, y - t * s + w * .8], w * .8, fill=col)
    cactus(W * 0.885, H * 0.95, 1.35); cactus(W * 0.58, H * 0.93, 0.7); cactus(W * 0.2, H * 0.94, 1.0)
    return fin(np.asarray(im, float), 4)


def pines(sky, moon, moonpos, cols, seed, moonr=0.13, w=W, h=H, stars=0):
    a = ramp(w, h, sky)
    cx, cy = w * moonpos[0], h * moonpos[1]
    a = mix(a, moon, glow(w, h, cx, cy, h * 0.22, 1.9) * 0.55)
    tex = fbm(w, h, 420, seed + 5) * 0.28 + 0.78
    a = a * (1 - disc(w, h, cx, cy, h * moonr, 4)[..., None]) + (hexc(moon)[None, None] * tex[..., None]) * disc(w, h, cx, cy, h * moonr, 4)[..., None]
    if stars:
        r = rng(seed)
        for _ in range(stars):
            x, y = int(r.random() * w), int(r.random() * h * 0.6); s = r.choice([1, 1, 2, 3])
            if np.hypot(x - cx, y - cy) > h * moonr * 1.15: a[y:y + s, x:x + s] = a[y:y + s, x:x + s] * 0.3 + 200 * 0.9 * r.random() ** .5
    im = fin(a, 0); r = rng(seed)
    for li, (base, hh, col, n) in enumerate(cols):
        d = ImageDraw.Draw(im); gy = ridge(w, h * base, h * 0.02, 4, seed + li)
        d.polygon([(0, h)] + list(zip(range(0, w, 5), gy[::5])) + [(w, h)], fill=col)
        for _ in range(n):
            x = r.random() * w; th = h * hh * (0.55 + r.random() * 0.75); y0 = gy[int(min(w - 1, x))] + 20; bw = th * (0.13 + 0.05 * r.random())
            pts_l, pts_r = [], []; k = 15
            for j in range(k):
                t = j / k; y = y0 - th + th * t * 0.94; ww = bw * t ** 0.85
                pts_l += [(x - ww * (0.5 + r.random() * .15), y), (x - ww - r.random() * 6, y + th / k * 0.72)]
                pts_r += [(x + ww * (0.5 + r.random() * .15), y), (x + ww + r.random() * 6, y + th / k * 0.72)]
            d.polygon([(x, y0 - th - th * 0.03)] + pts_r + pts_l[::-1], fill=col); d.rectangle([x - th * .012, y0 - th * .1, x + th * .012, y0 + 40], fill=col)
        if li < len(cols) - 1:
            fog = Image.fromarray((np.clip(fbm(w, h, 900, seed + 20 + li, stretch=3) * 1.4 - 0.45, 0, 1) * np.exp(-((np.arange(h) / h - base - 0.02) / 0.09) ** 2)[:, None] * 190).astype(np.uint8))
            im.paste(Image.new("RGB", (w, h), sky[-1][1]), (0, 0), fog)
    return fin(np.asarray(im, float), 5)


def blood_pines():
    return pines([(0, "#120507"), (0.5, "#3B0A10"), (0.85, "#8A1A1C"), (1, "#A32A22")], "#E2492F", (0.75, 0.42),
                 [(0.74, 0.2, "#4A0D12", 60), (0.85, 0.3, "#26070B", 46), (0.97, 0.46, "#0A0204", 30)], 5, 0.17)


def blue_pines():
    return pines([(0, "#050B1E"), (0.5, "#12305A"), (0.85, "#3F7A9A"), (1, "#8CC1C9")], "#F3F1DA", (0.73, 0.27),
                 [(0.72, 0.18, "#2C5F80", 64), (0.84, 0.28, "#143A58", 46), (0.97, 0.42, "#06172B", 30)], 9, 0.085, stars=900)


def eclipse():
    w, h = W, H; cx, cy, r = w * 0.755, h * 0.44, h * 0.2
    y, x = np.mgrid[:h, :w]; dist = np.hypot(x - cx, y - cy); ang = np.arctan2(y - cy, x - cx)
    rays = np.zeros_like(ang); rr = rng(3)
    for k in range(1, 26): rays += np.cos(ang * k * 2 + rr.random() * 6.28) * rr.random() / k ** .45
    rays = (rays - rays.min()) / np.ptp(rays)
    e = np.clip(dist / r - 1, 0, None)
    cor = np.exp(-e * (3.2 - rays * 2.0)) * 0.95 + np.exp(-e * 22) * 0.9
    base = ramp(w, h, [(0, "#04060C"), (1, "#0A0F1E")]) + fbm(w, h, 1100, 12)[..., None] * np.array([10, 18, 40])
    a = base + cor[..., None] * np.array([255, 226, 178]) * 0.95
    a = a * (1 - disc(w, h, cx, cy, r, 3)[..., None])
    a += (glow(w, h, cx + r * 0.72, cy - r * 0.72, 34, 2.6) * 1.1)[..., None] * np.array([255, 246, 225])
    for _ in range(1500):
        i, j, s = int(rr.random() * h), int(rr.random() * w), rr.choice([1, 1, 1, 2, 3])
        if dist[i, j] > r * 1.5: a[i:i + s, j:j + s] += 170 * rr.random() ** 2
    return fin(a, 4)


def windows_night():
    """An office tower after hours: a grid of windows, a few still lit."""
    w, h = W, H; r = rng(21); a = np.zeros((h, w, 3)); a[:] = hexc("#0B0F1A")
    cw, ch = 150, 178; lit = []
    for i, y in enumerate(range(-20, h, ch)):
        for j, x in enumerate(range(-30, w, cw)):
            on = r.random() < 0.13; c = hexc("#FFC25E") * (0.75 + r.random() * .25) if on else hexc("#1A2234") * (0.7 + r.random() * .6)
            y0, y1, x0, x1 = max(0, y + 26), min(h, y + ch - 22), max(0, x + 16), min(w, x + cw - 16)
            if y1 <= y0 or x1 <= x0: continue
            t = np.linspace(1.12, 0.72, y1 - y0)[:, None, None]; a[y0:y1, x0:x1] = c * t
            if on:
                if r.random() < .7:
                    b = int((y1 - y0) * (0.2 + .3 * r.random())); a[y0:y0 + b:9, x0:x1] *= .55
                lit.append((x0, y0, x1, y1))
            m = (x0 + x1) // 2; a[y0:y1, m - 2:m + 2] = hexc("#0B0F1A")
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    # One person still at the glass.
    c = min(lit, key=lambda b: abs(b[0] - w * .8) + abs(b[1] - h * .46)); x0, y0, x1, y1 = c; mx, hh = x0 + (x1 - x0) * .32, y1 - y0
    d.ellipse([mx - 11, y0 + hh * .30, mx + 11, y0 + hh * .30 + 26], fill="#0B0F1A"); d.rounded_rectangle([mx - 21, y0 + hh * .30 + 28, mx + 21, y1 + 14], 12, fill="#0B0F1A")
    g = im.filter(ImageFilter.GaussianBlur(38)); a = np.asarray(im, float) + np.asarray(g, float) * 0.75
    return fin(a, 5)


def blinds():
    w, h = FW, FH; y, x = np.mgrid[:h, :w]
    skew = y + x * 0.22; band = (skew % 170) / 170
    b = np.clip((np.abs(band - 0.5) - 0.2) * 14, 0, 1)
    fall = glow(w, h, w * 0.62, h * 0.42, h * 0.36, 3.2)
    a = np.zeros((h, w, 3)) + hexc("#0A0B0D"); a += (b * fall)[..., None] * hexc("#F2B35A") * 1.0 + (fbm(w, h, 700, 4) * fall)[..., None] * 22
    im = fin(a, 0)
    # A figure in a hat, cut out of the light.
    m = Image.new("L", (w, h), 0); d = ImageDraw.Draw(m); cx, cy = w * .6, h * .47; s = w / 1950
    d.ellipse([cx - 128 * s, cy - 190 * s, cx + 128 * s, cy + 200 * s], fill=255)
    d.ellipse([cx - 335 * s, cy - 118 * s, cx + 335 * s, cy - 14 * s], fill=255)
    d.pieslice([cx - 172 * s, cy - 330 * s, cx + 172 * s, cy + 190 * s], 180, 360, fill=255); d.rectangle([cx - 172 * s, cy - 72 * s, cx + 172 * s, cy - 60 * s], fill=255)
    d.ellipse([cx - 62 * s, cy - 352 * s, cx + 62 * s, cy - 296 * s], fill=0)
    d.polygon([(cx - 90 * s, cy + 150 * s), (cx + 90 * s, cy + 150 * s), (cx + 170 * s, cy + 330 * s), (cx + 520 * s, cy + 470 * s), (cx + 640 * s, h), (cx - 640 * s, h), (cx - 520 * s, cy + 470 * s), (cx - 170 * s, cy + 330 * s)], fill=255)
    d.polygon([(cx - 175 * s, cy + 250 * s), (cx - 255 * s, cy + 150 * s), (cx - 60 * s, cy + 420 * s)], fill=255); d.polygon([(cx + 175 * s, cy + 250 * s), (cx + 255 * s, cy + 150 * s), (cx + 60 * s, cy + 420 * s)], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(5)); im.paste(Image.new("RGB", (w, h), "#07080A"), (0, 0), m)
    return fin(np.asarray(im, float), 7)


def paper(cols, seed, w=W, h=H):
    """Cut-paper waves with soft shadows."""
    im = Image.new("RGB", (w, h), cols[0]); r = rng(seed); n = len(cols) - 1
    for i, c in enumerate(cols[1:]):
        x = np.arange(0, w + 1, 12); base = h * (0.42 + 0.5 * i / n); p1, p2 = r.random(2) * 6.28
        y = base + np.sin(x / w * 6.28 * (0.8 + r.random() * .8) + p1) * h * .055 + np.sin(x / w * 6.28 * (1.8 + r.random()) + p2) * h * .022
        m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).polygon([(0, h)] + list(zip(x, y)) + [(w, h)], fill=255)
        sh = ImageChops.offset(m.filter(ImageFilter.GaussianBlur(34)), 0, -22).point(lambda v: int(v * .42)); im.paste(Image.new("RGB", (w, h), "#000000"), (0, 0), sh)
        lay = Image.fromarray(np.clip(np.zeros((h, w, 3)) + hexc(c) * np.linspace(1.05, .9, h)[:, None, None] + (fbm(w, h, 60, seed + i, 3)[..., None] - .5) * 9, 0, 255).astype(np.uint8)); im.paste(lay, (0, 0), m)
    return im


def paper_sunset(): return paper(["#FFF1DC", "#FFC98B", "#FF9A6B", "#EE6A5B", "#B8476A", "#6B2E68", "#331A4B"], 4)
def paper_sea(): return paper(["#EAF6F4", "#BFE3DF", "#86C8C8", "#4CA3AE", "#247C90", "#125671", "#0A3350"], 17)


def contour():
    """Map lines on deep green: nonfiction, memoir, travel."""
    w, h = W, H; f = fbm(w, h, 1250, 31, 4) * 26
    gy, gx = np.gradient(f); g = np.hypot(gx, gy) + 1e-6
    d = np.abs(f - np.round(f)) / g; major = (np.round(f) % 5 == 0)
    line = np.clip(np.where(major, 3.1, 1.7) - d, 0, 1) * np.where(major, 0.95, 0.5)
    a = np.zeros((h, w, 3)) + hexc("#12332B"); a = mix(a, "#D9C48F", line)
    return fin(a, 3)


def marble(base, vein, foil, seed, w=W, h=H):
    f1, f2 = fbm(w, h, 1500, seed), fbm(w, h, 1100, seed + 1); y, x = np.mgrid[:h, :w]
    def v(freq, sharp, s, k):
        t = (x * .8 + y * .62) / w * freq + f1 * k + f2 * k * .6 + s; return np.clip(1 - np.abs(np.sin(t * np.pi)) * sharp, 0, 1)
    a = np.zeros((h, w, 3)) + hexc(base); a = mix(a, vein, np.clip(f2 * f1 * 1.5, 0, 1) * .55); a = mix(a, vein, v(4.2, 5, .3, 1.7) * fbm(w, h, 600, seed + 6) * .8)
    m = v(2.6, 15, .1, 1.9) * np.clip(fbm(w, h, 500, seed + 3) * 1.9 - .45, 0, 1); shine = fbm(w, h, 170, seed + 4)[..., None]
    gold = hexc(foil) * (0.62 + shine * .75)
    return fin(a * (1 - m[..., None]) + gold * m[..., None], 2)


def marble_black(): return marble("#0C0C0F", "#3A3B42", "#E3C27A", 6)
def marble_blush(): return marble("#F4E4DF", "#D9ABA6", "#C98F5B", 15)


def smoke(c1, c2, bg, seed, w=W, h=H):
    y, x = np.mgrid[:h, :w]; f = fbm(w, h, 1200, seed); g = fbm(w, h, 1000, seed + 1)
    def samp(n, dx, dy): return n[np.clip(y + dy, 0, h - 1).astype(int), np.clip(x + dx, 0, w - 1).astype(int)]
    n = fbm(w, h, 900, seed + 2, 6); n = samp(n, (f - .5) * 1500, (g - .5) * 1500); n2 = samp(fbm(w, h, 700, seed + 3, 6), (g - .5) * 1700, (f - .5) * 1300)
    a = np.zeros((h, w, 3)) + hexc(bg); a = mix(a, c1, np.clip(n * 1.9 - .82, 0, 1) ** 1.25); a = mix(a, c2, np.clip(n2 * 2.1 - 1.12, 0, 1) ** 1.2 * .95)
    return fin(a, 3)


def ink_violet(): return smoke("#6E2BC4", "#F0598C", "#0B0716", 23)
def ink_teal(): return smoke("#0E7C86", "#F4B860", "#06131A", 52)


def deco(bg="#0C0F14", gold="#D9B45B"):
    """Art Deco fans in gold."""
    s = 2; w, h = W, H; im = Image.new("RGB", (w, h), bg); d = ImageDraw.Draw(im); R = 330
    g = tuple(int(v) for v in hexc(gold)); g2 = tuple(int(v * .62) for v in g)
    rows = int(h / (R * .5)) + 4
    for i in range(rows, -2, -1):
        pass
    for i in range(-1, rows):
        y = i * R * .5; off = R if i % 2 else 0
        for x in range(-R + off - R, w + 2 * R, 2 * R):
            d.ellipse([x - R, y - R + R, x + R, y + R + R], fill=bg, outline=g, width=7)
            for k, (q, wd, c) in enumerate([(.86, 3, g2), (.7, 5, g), (.52, 3, g2), (.34, 5, g)]): d.ellipse([x - R * q, y + R - R * q, x + R * q, y + R + R * q], outline=c, width=wd)
            for a in np.linspace(np.pi, 2 * np.pi, 13): d.line([x + np.cos(a) * R * .34, y + R + np.sin(a) * R * .34, x + np.cos(a) * R * .52, y + R + np.sin(a) * R * .52], fill=g, width=4)
    return im


def synth():
    """Neon grid and a striped sun."""
    w, h = W, H; hz = int(h * .62); a = np.zeros((h, w, 3)); a[:hz] = ramp(w, hz, [(0, "#0B0626"), (.6, "#3A0F5E"), (1, "#E03A8C")])
    cx, cy, r = w * .755, hz - h * .1, h * .23; m = disc(w, h, cx, cy, r, 3); yy = np.arange(h)
    st = np.ones(h)
    for k in range(9): c = cy - r * .05 + k * r * .135; st[(yy > c) & (yy < c + 8 + k * 5)] = 0
    sun = ramp(w, h, [(0, "#FFD75E"), ((cy - r) / h, "#FFD75E"), ((cy + r) / h, "#FF2E88"), (1, "#FF2E88")]); m = m * st[:, None]; m[hz:] = 0
    a = mix(a, "#FF4FA0", glow(w, h, cx, cy, r * 1.25, 3) * .4 * (np.arange(h) < hz)[:, None]); a = a * (1 - m[..., None]) + sun * m[..., None]
    y, x = np.mgrid[hz:h, :w]; z = 1 / ((y - hz + 6) / (h - hz)); u = (x - cx) / w * z * 9; v = z * 5
    def ln(t, wd): f = np.abs(t - np.round(t)); return np.clip(1 - f / wd, 0, 1)
    dv = np.clip(z * z * .016, .02, .5); g = np.maximum(ln(u, np.clip(z * .018, .012, .5)), ln(v, dv)); fade = np.clip((y - hz) / 60, .35, 1)
    floor = np.zeros((h - hz, w, 3)) + hexc("#0D0523"); a[hz:] = mix(floor, "#25E6F5", g * fade * .95)
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); r2 = rng(4); px = np.asarray(im).copy()
    for _ in range(700):
        i, j, s = int(r2.random() * hz * .6), int(r2.random() * w), r2.choice([2, 3, 4])
        if np.hypot(j - cx, i - cy) > r: px[i:i + s, j:j + s] = 235
    im = Image.fromarray(px); return fin(np.asarray(im, float) + np.asarray(im.filter(ImageFilter.GaussianBlur(26)), float) * .45, 3)


def hill_crosses():
    """Three crosses on a hill at sunrise."""
    w, h = W, H; cx, cy = w * .755, h * .57
    a = ramp(w, h, [(0, "#16213F"), (.3, "#5B4B7A"), (.5, "#D9826B"), (.66, "#FFD08A"), (1, "#FFD08A")])
    y, x = np.mgrid[:h, :w]; ang = np.arctan2(y - cy, x - cx); rays = np.zeros_like(ang); r = rng(12)
    for k in range(6, 30): rays += np.cos(ang * k + r.random() * 6.28) / k ** .5
    rays = np.clip((rays - rays.min()) / np.ptp(rays) * 1.7 - .55, 0, 1); a = mix(a, "#FFF0C8", rays * glow(w, h, cx, cy, h * .42, 2) * .5)
    a = mix(a, "#FFF6DD", glow(w, h, cx, cy, h * .13, 2.1) * .95)
    im = fin(a, 0); d = ImageDraw.Draw(im)
    t = np.arange(0, w + 1, 6); far = h * .8 - np.exp(-((t - w * .3) / (w * .22)) ** 2) * h * .07 + np.sin(t / 260) * 8; d.polygon([(0, h)] + list(zip(t, far)) + [(w, h)], fill="#6E4A66")
    hill = h * .93 - np.exp(-((t - cx) / (w * .17)) ** 2) * h * .235 + np.sin(t / 90) * 4; d.polygon([(0, h)] + list(zip(t, hill)) + [(w, h)], fill="#1B1730")
    def cross(x0, s):
        b = float(np.interp(x0, t, hill)) + 26; wd = 25 * s; d.rectangle([x0 - wd / 2, b - 430 * s, x0 + wd / 2, b], fill="#1B1730"); d.rectangle([x0 - 125 * s, b - 325 * s, x0 + 125 * s, b - 325 * s + wd], fill="#1B1730")
    cross(cx, 1.18); cross(cx - 330, .8); cross(cx + 330, .8)
    r = rng(2)
    for _ in range(1400):
        x0 = r.random() * w; b = float(np.interp(x0, t, hill)); d.line([x0, b + 6, x0 + r.normal(0, 9), b - 8 - r.random() * 26], fill="#1B1730", width=3)
    return fin(np.asarray(im, float), 4)


def sunburst(bg, ray, w=FW, h=FH, cx=.5, cy=.66, n=22):
    im = Image.new("RGB", (w * 2, h * 2), bg); d = ImageDraw.Draw(im); X, Y = w * 2 * cx, h * 2 * cy; R = h * 4
    for k in range(n): a0 = k * 2 * np.pi / n; d.polygon([(X, Y), (X + np.cos(a0) * R, Y + np.sin(a0) * R), (X + np.cos(a0 + np.pi / n) * R, Y + np.sin(a0 + np.pi / n) * R)], fill=ray)
    return im.resize((w, h), Image.LANCZOS)


def kid_balloon():
    """A hot-air balloon over round hills."""
    k = 2; w, h = W, H; im = Image.new("RGB", (w, h), "#8FD3F0"); a = ramp(w, h, [(0, "#4FB3E8"), (.65, "#C9EEF7"), (1, "#E9F9F4")]); im = fin(a, 0); d = ImageDraw.Draw(im)
    def cloud(x, y, s):
        for dx, dy, r in [(-120, 20, 70), (-50, -20, 95), (50, -35, 110), (140, 10, 80)]: d.ellipse([x + (dx - r) * s, y + (dy - r) * s, x + (dx + r) * s, y + (dy + r) * s], fill="#FFFFFF")
        d.rounded_rectangle([x - 190 * s, y + 10 * s, x + 220 * s, y + 92 * s], 41 * s, fill="#FFFFFF")
    for c in [(300, 420, .9), (1150, 760, 1.15), (1500, 260, .7), (2080, 1290, .75), (3130, 1080, .95), (600, 1190, .6)]: cloud(*c)
    t = np.arange(0, w + 1, 6)
    for base, amp, per, ph, col in [(.76, .05, 720, .4, "#9ADBA0"), (.83, .055, 560, 2.2, "#5CC07F"), (.91, .045, 640, 4.4, "#2F9E68")]: d.polygon([(0, h)] + list(zip(t, h * base - np.sin(t / per + ph) * h * amp)) + [(w, h)], fill=col)
    r = rng(5)
    for _ in range(26):
        x = r.random() * w; y = h * (.88 + r.random() * .1); s = 26 + r.random() * 26; d.rectangle([x - 5, y - 6, x + 5, y + s * 1.3], fill="#7B4B2A"); d.ellipse([x - s, y - s * 2.1, x + s, y], fill=["#1F7F55", "#F2A541", "#E8695B"][int(r.random() * 3)])
    # the balloon
    cx, cy, R = w * .755, h * .52, 330; bal = Image.new("RGBA", (2 * R + 40, 1000)); b = ImageDraw.Draw(bal); cols = ["#FF5E5B", "#FFD23F", "#FF8C42", "#FFFFFF"]
    mask = Image.new("L", bal.size, 0); md = ImageDraw.Draw(mask); th = np.linspace(0, 2 * np.pi, 400)
    pts = [(20 + R + np.sin(q) * R * (1 if np.cos(q) > 0 else (1 - .72 * (-np.cos(q)) ** 2.1)), 20 + R - np.cos(q) * R * (1 if np.cos(q) > 0 else 1.28)) for q in th]; md.polygon(pts, fill=255)
    for i in range(8, 0, -1):
        rw = R * np.sin(i / 8 * np.pi / 2); b.ellipse([20 + R - rw, 0, 20 + R + rw, 2 * R * 1.28], fill=cols[i % 4])
    lay = Image.new("RGBA", bal.size); lay.paste(bal, (0, 0), mask); im.paste(lay, (int(cx - R - 20), int(cy - R - 160)), lay.split()[3]); bot = cy - R - 160 + 20 + R + R * 1.28
    for dx in (-78, -30, 30, 78): d.line([cx + dx, bot - 14, cx + dx * .72, bot + 118], fill="#6B4226", width=6)
    d.rounded_rectangle([cx - 66, bot + 112, cx + 66, bot + 212], 20, fill="#B9753F"); d.rounded_rectangle([cx - 74, bot + 104, cx + 74, bot + 130], 12, fill="#8A5227")
    return im


def kid_moon():
    """A sleepy moon over a village."""
    w, h = W, H; a = ramp(w, h, [(0, "#1B1B58"), (.55, "#4B3C9A"), (1, "#9A6CC4")]); im = fin(a, 0); d = ImageDraw.Draw(im); r = rng(14)
    for _ in range(230):
        x, y, s = r.random() * w, r.random() * h * .68, r.choice([4, 5, 7, 9]); d.ellipse([x - s, y - s, x + s, y + s], fill="#FFF3B0")
    for _ in range(26):
        x, y, s = r.random() * w, r.random() * h * .55, 20 + r.random() * 18; p = [(x + np.cos(q * np.pi / 5 - np.pi / 2) * (s if q % 2 == 0 else s * .42), y + np.sin(q * np.pi / 5 - np.pi / 2) * (s if q % 2 == 0 else s * .42)) for q in range(10)]; d.polygon(p, fill="#FFE27A")
    cx, cy, R = w * .755, h * .47, 330; g = Image.new("L", (w, h), 0); ImageDraw.Draw(g).ellipse([cx - R * 1.35, cy - R * 1.35, cx + R * 1.35, cy + R * 1.35], fill=120); im.paste(Image.new("RGB", (w, h), "#FFE9A8"), (0, 0), g.filter(ImageFilter.GaussianBlur(110))); d = ImageDraw.Draw(im)
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill="#FFE9A8")
    for x, y, q in [(-190, -150, 50), (200, 170, 62), (-60, 235, 36), (215, -120, 34)]: d.ellipse([cx + x - q, cy + y - q, cx + x + q, cy + y + q], fill="#F6D67F")
    for sx in (-1, 1): d.arc([cx + sx * 112 - 62, cy - 60, cx + sx * 112 + 62, cy + 40], 15, 165, fill="#5A4590", width=13); d.ellipse([cx + sx * 190 - 44, cy + 48, cx + sx * 190 + 44, cy + 112], fill="#FFB7A0")
    d.arc([cx - 70, cy + 20, cx + 70, cy + 122], 25, 155, fill="#5A4590", width=13)
    t = np.arange(0, w + 1, 6)
    for base, amp, per, ph, col in [(.82, .04, 640, 1, "#3A2F86"), (.92, .04, 520, 3.4, "#231C5E")]:
        yy = h * base - np.sin(t / per + ph) * h * amp; d.polygon([(0, h)] + list(zip(t, yy)) + [(w, h)], fill=col)
        for x in np.arange(120, w, 330 if base < .9 else 420):
            x = x + r.random() * 120; b = float(np.interp(x, t, yy)); s = .8 if base < .9 else 1.25; c = "#5A4BB0" if base < .9 else "#3A2F86"; q = 80 * s
            d.rectangle([x - q, b - 120 * s, x + q, b + 60], fill=c); d.polygon([(x - q * 1.25, b - 118 * s), (x, b - 210 * s), (x + q * 1.25, b - 118 * s)], fill="#E8695B" if r.random() < .5 else "#F2A541")
            d.rounded_rectangle([x - 26 * s, b - 88 * s, x + 26 * s, b - 34 * s], 8, fill="#FFE27A")
    return im


def kid_whale():
    """A whale carrying a small lighthouse."""
    w, h = W, H; im = fin(ramp(w, h, [(0, "#FFE3C2"), (.55, "#FFC7B0"), (1, "#FFC7B0")]), 0); d = ImageDraw.Draw(im); cx, wl = w * .755, h * .7
    d.ellipse([cx + 210, h * .3 - 90, cx + 390, h * .3 + 90], fill="#FFF7DA")
    t = np.arange(0, w + 1, 6); d.polygon([(0, h)] + list(zip(t, wl - 40 + np.sin(t / 95) * 16)) + [(w, h)], fill="#7CC6CF")
    # whale body
    b = Image.new("L", (w, h), 0); bd = ImageDraw.Draw(b); bd.ellipse([cx - 640, wl - 330, cx + 430, wl + 420], fill=255); bd.rectangle([0, int(wl + 70), w, h], fill=0)
    tail = [(cx + 300, wl - 20), (cx + 560, wl - 150), (cx + 610, wl - 330), (cx + 500, wl - 470), (cx + 650, wl - 420), (cx + 740, wl - 540), (cx + 770, wl - 390), (cx + 700, wl - 300), (cx + 640, wl - 40), (cx + 380, wl + 110)]; bd.polygon(tail, fill=255)
    b = b.filter(ImageFilter.GaussianBlur(9)).point(lambda v: 255 if v > 128 else 0).filter(ImageFilter.GaussianBlur(1.4)); im.paste(Image.new("RGB", (w, h), "#2C5F86"), (0, 0), b); d = ImageDraw.Draw(im)
    d.ellipse([cx - 470, wl - 90, cx - 424, wl - 44], fill="#FFFFFF"); d.ellipse([cx - 460, wl - 78, cx - 434, wl - 50], fill="#16324A"); d.arc([cx - 660, wl - 90, cx - 420, wl + 60], 20, 95, fill="#16324A", width=9)
    # lighthouse
    x, y = cx - 90, wl - 300; d.polygon([(x - 78, y + 14), (x - 50, y - 330), (x + 50, y - 330), (x + 78, y + 14)], fill="#FFFFFF")
    for q in (0, 1, 2): 
        y1, y2 = y - 60 - q * 110, y - 112 - q * 110; f = lambda v: 78 - 28 * (y - v) / 330; d.polygon([(x - f(y1), y1), (x - f(y2), y2), (x + f(y2), y2), (x + f(y1), y1)], fill="#E8574F")
    d.rectangle([x - 62, y - 346, x + 62, y - 326], fill="#16324A"); d.rectangle([x - 36, y - 410, x + 36, y - 346], fill="#FFE27A"); d.polygon([(x - 56, y - 408), (x, y - 470), (x + 56, y - 408)], fill="#E8574F")
    beam = Image.new("L", (w, h), 0); bd = ImageDraw.Draw(beam); bd.polygon([(x - 30, y - 380), (-200, y - 900), (-200, y - 120)], fill=150); fade = Image.fromarray((np.repeat(np.clip((np.arange(w) - x + 1500) / 1500, 0, 1)[None], h, 0) * 255).astype(np.uint8)); im.paste(Image.new("RGB", (w, h), "#FFF7C9"), (0, 0), ImageChops.multiply(beam.filter(ImageFilter.GaussianBlur(12)), fade)); d = ImageDraw.Draw(im)
    for base, per, ph, col in [(wl + 40, 110, 0, "#4FA9B8"), (wl + 180, 135, 2, "#2F88A0"), (wl + 330, 120, 4, "#1C6683"), (wl + 500, 150, 1, "#124B66")]: d.polygon([(0, h)] + list(zip(t, base + np.sin(t / per + ph) * 26)) + [(w, h)], fill=col)
    r = rng(3)
    for _ in range(9): x, y = r.random() * w, h * (.12 + r.random() * .3); d.arc([x - 40, y - 20, x, y + 20], 200, 340, fill="#8A5A66", width=7); d.arc([x, y - 20, x + 40, y + 20], 200, 340, fill="#8A5A66", width=7)
    return im



def coffee_desk(w=2400, h=2280, k=2):
    """A desk from above: cup, notebook, pencil, phone. Flat colours, soft shadows."""
    W2, H2 = w * k, h * k; u = W2 / 100
    im = Image.fromarray(np.clip(ramp(W2, H2, [(0, "#F6C445"), (1, "#EFA92B")]), 0, 255).astype(np.uint8))
    def layer(draw, shadow=(1.5, 1.9), blur=1.1, dark=0.34):
        nonlocal im
        lay = Image.new("RGBA", (W2, H2), (0, 0, 0, 0)); draw(lay)
        a = lay.split()[3]; sm = Image.new("L", (W2, H2), 0); sm.paste(a, (int(shadow[0] * u), int(shadow[1] * u)))
        small = sm.resize((W2 // 8, H2 // 8)).filter(ImageFilter.GaussianBlur(blur * u / 8)).resize((W2, H2), Image.BICUBIC)
        im.paste(Image.new("RGB", (W2, H2), "#5A2E06"), (0, 0), small.point(lambda v: int(v * dark))); im.paste(lay, (0, 0), a)
    def turned(bw, bh, cx, cy, ang, draw):
        p = Image.new("RGBA", (int(bw * u), int(bh * u)), (0, 0, 0, 0)); draw(ImageDraw.Draw(p), bw, bh); p = p.rotate(ang, expand=True, resample=Image.BICUBIC)
        return lambda lay: lay.paste(p, (int(cx * u - p.width / 2), int(cy * u - p.height / 2)), p)
    def notebook(d, bw, bh):
        d.rounded_rectangle([0, 0, bw * u - 1, bh * u - 1], u * 1.6, fill="#1D2B4F"); d.rounded_rectangle([1.2 * u, 1 * u, (bw - .9) * u, (bh - 1) * u], u, fill="#FFFDF6")
        for y in np.arange(6, bh - 3, 3.1): d.line([5.5 * u, y * u, (bw - 4) * u, y * u], fill="#C9D3E2", width=int(u * .16))
        d.line([8.5 * u, 1 * u, 8.5 * u, (bh - 1) * u], fill="#EE8A7B", width=int(u * .16))
        for y in np.arange(3, bh - 2, 3): d.ellipse([2.2 * u, y * u, 3.6 * u, (y + 1.4) * u], fill="#1D2B4F")
    def pencil(d, bw, bh):
        d.rectangle([4 * u, 0, (bw - 7) * u, bh * u], fill="#E5484D"); d.rectangle([4 * u, bh * .34 * u, (bw - 7) * u, bh * .66 * u], fill="#F06A6A")
        d.rounded_rectangle([0, 0, 3.4 * u, bh * u], u * .7, fill="#F7B6B2"); d.rectangle([2.6 * u, 0, 4.4 * u, bh * u], fill="#C9CED6")
        d.polygon([((bw - 7) * u, 0), (bw * u, bh / 2 * u), ((bw - 7) * u, bh * u)], fill="#F6D8AE"); d.polygon([((bw - 2.2) * u, bh * .345 * u), (bw * u, bh / 2 * u), ((bw - 2.2) * u, bh * .655 * u)], fill="#26262B")
    def cup(lay):
        d = ImageDraw.Draw(lay); cx, cy = 66 * u, 47 * u
        c = lambda r, f, dx=0, dy=0: d.ellipse([cx + dx * u - r * u, cy + dy * u - r * u, cx + dx * u + r * u, cy + dy * u + r * u], fill=f)
        c(24, "#FFFFFF"); c(22.6, "#F1F3F6"); c(17.5, "#E3E7ED")
    def mug(lay):
        d = ImageDraw.Draw(lay); cx, cy = 66 * u, 47 * u
        c = lambda r, f, dx=0, dy=0: d.ellipse([cx + dx * u - r * u, cy + dy * u - r * u, cx + dx * u + r * u, cy + dy * u + r * u], fill=f)
        d.line([cx, cy, cx + 17.5 * u, cy - 12.5 * u], fill="#FFFFFF", width=int(5 * u)); c(2.5, "#FFFFFF", 17.5, -12.5)
        c(15, "#FFFFFF"); c(13.3, "#D9DEE6"); c(12.6, "#5B2E12"); c(12, "#7A4119"); c(10.6, "#8E5022", -.5, -.5)
        for r, col in ((7.6, "#E9C79B"), (5.9, "#8E5022"), (4.4, "#E9C79B"), (2.8, "#8E5022"), (1.5, "#E9C79B")): # a poured heart, simplified to rings that lean
            d.ellipse([cx - r * u * .92, cy - r * u * .7 + (7.6 - r) * .35 * u, cx + r * u * .92, cy + r * u * .95 + (7.6 - r) * .35 * u], fill=col)
    layer(turned(46, 60, 13, 60, -9, notebook)); layer(cup); layer(mug, (.9, 1.1), .8, .3); layer(turned(38, 2.7, 27, 47, 38, pencil), (.7, .9), .5, .32)
    return im.resize((w, h), Image.LANCZOS)

ALL = {f.__name__.replace("_", "-"): f for f in (peaks_dawn, peaks_teal, mesa, blood_pines, blue_pines, eclipse, windows_night, blinds, paper_sunset, paper_sea,
       contour, marble_black, marble_blush, ink_violet, ink_teal, deco, synth, hill_crosses, kid_balloon, kid_moon, kid_whale, coffee_desk)}

if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for n in sys.argv[2:] or ALL:
        ALL[n]().save(out / f"{n}.png"); print(n)
