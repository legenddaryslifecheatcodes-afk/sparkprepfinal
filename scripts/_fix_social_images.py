#!/usr/bin/env python3
"""Create 1.91:1 social images for the remaining feature pages and the video poster."""
import html
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
PUBLIC = ROOT / "public"
SITE = "https://sparkprep.legenddary.com"

FEATURE_IMAGES = {
    "/features/ai-book-cover-maker/": (
        "public/features/ai-book-cover-maker/img/3-template-applied.jpg",
        "public/features/ai-book-cover-maker/img/social-card.jpg",
    ),
    "/features/book-editor-interior-formatter/": (
        "public/features/book-editor-interior-formatter/img/2-write-and-see-pages.jpg",
        "public/features/book-editor-interior-formatter/img/social-card.jpg",
    ),
    "/features/ai-writing-assistant/": (
        "public/features/ai-writing-assistant/img/2-spelling-grammar-suggestions.jpg",
        "public/features/ai-writing-assistant/img/social-card.jpg",
    ),
    "/features/multi-platform-prep/": (
        "public/features/multi-platform-prep/img/2-ingramspark.jpg",
        "public/features/multi-platform-prep/img/social-card.jpg",
    ),
    "/features/cover-template-designer/": (
        "public/features/cover-template-designer/img/1-your-title-on-every-template.jpg",
        "public/features/cover-template-designer/img/social-card.jpg",
    ),
}
VIDEO_PATH = "/video/"
VIDEO_SOURCE = "public/media/sparkprep-commercial-poster.jpg"
VIDEO_OUTPUT = "public/media/sparkprep-commercial-social.jpg"


def get_attr(tag: str, attr: str) -> str:
    m = re.search(r"\b" + attr + r'="([^"]*)"', tag, re.I)
    return html.unescape(m.group(1)) if m else ""


def set_meta(text: str, attr: str, name: str, content: str) -> str:
    pat = re.compile(rf'<meta\b[^>]*\b{attr}="{re.escape(name)}"[^>]*>', re.I)
    m = pat.search(text)
    assert m, f"missing meta {attr}={name}"
    tag = m.group(0)
    escaped = html.escape(content, quote=True)
    if re.search(r'\bcontent="[^"]*"', tag, re.I):
        new_tag = re.sub(r'\bcontent="[^"]*"', f'content="{escaped}"', tag, count=1, flags=re.I)
    else:
        new_tag = tag[:-1].rstrip() + f' content="{escaped}">'
    return text[: m.start()] + new_tag + text[m.end() :]


def make_feature_card(source: Path, output: Path) -> None:
    with Image.open(source) as im:
        width, height = im.size
        crop_height = round(width * 628 / 1200)
        top = max(0, min(height - crop_height, 64))
        card = im.crop((0, top, width, top + crop_height)).resize((1200, 628), Image.LANCZOS)
        card.save(output, "JPEG", quality=86, optimize=True, progressive=True)


def make_video_card(source: Path, output: Path) -> None:
    with Image.open(source) as im:
        rgb = im.convert("RGB")
        background = ImageOps.fit(rgb, (1200, 628), method=Image.LANCZOS, centering=(0.5, 0.5))
        background = background.filter(ImageFilter.GaussianBlur(28))
        background = Image.blend(background, Image.new("RGB", (1200, 628), (0, 0, 0)), 0.35)
        foreground = rgb.resize((round(rgb.width * 628 / rgb.height), 628), Image.LANCZOS)
        x = (1200 - foreground.width) // 2
        background.paste(foreground, (x, 0))
        background.save(output, "JPEG", quality=86, optimize=True, progressive=True)


for source_rel, output_rel in FEATURE_IMAGES.values():
    make_feature_card(ROOT / source_rel, ROOT / output_rel)
make_video_card(ROOT / VIDEO_SOURCE, ROOT / VIDEO_OUTPUT)

# Update the six static pages.
for path, (_, output_rel) in FEATURE_IMAGES.items():
    page = PUBLIC / path.strip("/") / "index.html"
    text = page.read_text(encoding="utf-8")
    new_url = SITE + "/" + output_rel.removeprefix("public/")
    text = set_meta(text, "property", "og:image", new_url)
    text = set_meta(text, "name", "twitter:image", new_url)
    page.write_text(text, encoding="utf-8")

video_page = PUBLIC / "video/index.html"
text = video_page.read_text(encoding="utf-8")
video_url = SITE + "/" + VIDEO_OUTPUT.removeprefix("public/")
text = set_meta(text, "property", "og:image", video_url)
text = set_meta(text, "name", "twitter:image", video_url)
video_page.write_text(text, encoding="utf-8")

# Verify the six new images and the six pages.
all_outputs = [ROOT / output for _, output in FEATURE_IMAGES.values()] + [ROOT / VIDEO_OUTPUT]
for output in all_outputs:
    with Image.open(output) as im:
        assert im.size == (1200, 628), (output, im.size)
        assert im.format == "JPEG", (output, im.format)
        assert abs(im.width / im.height - 1.91) < 0.01, (output, im.width / im.height)
    print("image:", output.relative_to(ROOT), output.stat().st_size, "bytes", "1200x628")

for path, (_, output_rel) in FEATURE_IMAGES.items():
    page = PUBLIC / path.strip("/") / "index.html"
    text = page.read_text(encoding="utf-8")
    expected = SITE + "/" + output_rel.removeprefix("public/")
    assert get_attr(re.search(r'<meta\b[^>]*\bproperty="og:image"[^>]*>', text, re.I).group(0), "content") == expected
    assert get_attr(re.search(r'<meta\b[^>]*\bname="twitter:image"[^>]*>', text, re.I).group(0), "content") == expected
    assert get_attr(re.search(r'<meta\b[^>]*\bname="twitter:image:alt"[^>]*>', text, re.I).group(0), "content")
    print("page:", path, "->", expected)

text = video_page.read_text(encoding="utf-8")
assert get_attr(re.search(r'<meta\b[^>]*\bproperty="og:image"[^>]*>', text, re.I).group(0), "content") == video_url
assert get_attr(re.search(r'<meta\b[^>]*\bname="twitter:image"[^>]*>', text, re.I).group(0), "content") == video_url
assert get_attr(re.search(r'<meta\b[^>]*\bname="twitter:image:alt"[^>]*>', text, re.I).group(0), "content")
print("page:", VIDEO_PATH, "->", video_url)

subprocess.run(["node", "--check", str(ROOT / "scripts/build-guides.mjs")], check=True)
print("OK: 6 social images are 1200x628 (1.91:1); all six pages use them")
