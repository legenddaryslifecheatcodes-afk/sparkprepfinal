#!/usr/bin/env python3
"""Fix Twitter card title consistency, add image alt text, and add a 1.91:1 preflight social image."""
import html
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
PUBLIC = ROOT / "public"
SITE = "https://sparkprep.legenddary.com"
DEFAULT_IMAGE = SITE + "/brand/sparkprep-og.jpg"
DEFAULT_ALT = "Legenddary SparkPrep logo: The Evolution of Self Publishing"

OG_TITLE_FIXES = {
    "/features/automated-book-preflight/": "Book Preflight Check for KDP & IngramSpark | Legenddary SparkPrep",
    "/faq/": "Questions & Help for First-Time Authors | Legenddary SparkPrep",
    "/video/": "SparkPrep Commercial: A Rejected Book File, Fixed (Video)",
}
PREFLIGHT_PATH = "/features/automated-book-preflight/"
PREFLIGHT_SOCIAL_PATH = "/features/automated-book-preflight/img/social-card.jpg"
PREFLIGHT_SOCIAL_URL = SITE + PREFLIGHT_SOCIAL_PATH
PREFLIGHT_ALT = (
    "SparkPrep preflight report showing print problems in a book file: "
    "the page size is wrong and the file is not declared as PDF/X-1a."
)
SPECIAL_ALT = {
    PREFLIGHT_PATH: PREFLIGHT_ALT,
    "/video/": "SparkPrep commercial poster: an author's rejected book file is found and fixed.",
}


def must_replace(path: Path, old: str, new: str, count: int = 1) -> None:
    text = path.read_text(encoding="utf-8")
    found = text.count(old)
    assert found == count, f"{path}: expected {count} of {old!r}, found {found}"
    path.write_text(text.replace(old, new), encoding="utf-8")


def path_for(f: Path) -> str:
    rel = f.relative_to(PUBLIC).as_posix()
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel[:-5]


def get_attr(tag: str, attr: str) -> str:
    m = re.search(r"\b" + attr + r'="([^"]*)"', tag, re.I)
    return html.unescape(m.group(1)) if m else ""


def set_attr(tag: str, attr: str, value: str) -> str:
    escaped = html.escape(value, quote=True)
    if re.search(r"\b" + attr + r'="[^"]*"', tag, re.I):
        return re.sub(
            r"\b" + attr + r'="[^"]*"',
            lambda m: f'{attr}="{escaped}"',
            tag,
            count=1,
            flags=re.I,
        )
    return tag[:-1].rstrip() + f' {attr}="{escaped}">'


def set_meta(text: str, attr: str, name: str, content: str, required: bool = True) -> str:
    pat = re.compile(rf'<meta\b[^>]*\b{attr}="{re.escape(name)}"[^>]*>', re.I)
    m = pat.search(text)
    if not m:
        if required:
            raise AssertionError(f"missing meta {attr}={name}")
        return text
    new_tag = set_attr(m.group(0), "content", content)
    return text[: m.start()] + new_tag + text[m.end() :]


def get_meta_content(text: str, attr: str, name: str) -> str:
    pat = re.compile(rf'<meta\b[^>]*\b{attr}="{re.escape(name)}"[^>]*>', re.I)
    m = pat.search(text)
    return get_attr(m.group(0), "content") if m else ""


def img_alt_for(text: str, image_url: str) -> str:
    image_path = urlsplit(image_url).path
    for tag in re.findall(r"<img\b[^>]*>", text, re.I):
        src = get_attr(tag, "src")
        if src == image_url or src == image_path:
            alt = get_attr(tag, "alt").strip()
            if alt:
                return alt
    return ""


# 1) Keep the generated pages' templates in sync for future builds.
TW_IMAGE_JS = '<meta name="twitter:image" content="${SITE}/brand/sparkprep-og.jpg">\n'
TW_IMAGE_JS_ALT = TW_IMAGE_JS + f'<meta name="twitter:image:alt" content="{DEFAULT_ALT}">\n'
must_replace(ROOT / "scripts/build-guides.mjs", TW_IMAGE_JS, TW_IMAGE_JS_ALT)
must_replace(ROOT / "scripts/build-seo-pages.mjs", TW_IMAGE_JS, TW_IMAGE_JS_ALT)

TW_IMAGE_PY = '<meta name="twitter:image" content="{B}/brand/sparkprep-og.jpg">\n'
TW_IMAGE_PY_ALT = TW_IMAGE_PY + f'<meta name="twitter:image:alt" content="{DEFAULT_ALT}">\n'
for rel in [
    "scripts/build-answers.py",
    "scripts/build-aeo-pages.py",
    "scripts/build-apps-pages.py",
]:
    must_replace(ROOT / rel, TW_IMAGE_PY, TW_IMAGE_PY_ALT)

# 2) Build a 1200x628 (1.91:1) social image for the preflight feature page.
preflight_dir = PUBLIC / "features/automated-book-preflight/img"
source_image = preflight_dir / "4-every-problem-explained.jpg"
social_image = preflight_dir / "social-card.jpg"
with Image.open(source_image) as im:
    width, height = im.size
    crop_height = round(width * 628 / 1200)
    top = max(0, min(height - crop_height, 64))
    cropped = im.crop((0, top, width, top + crop_height)).resize((1200, 628), Image.LANCZOS)
    cropped.save(social_image, "JPEG", quality=86, optimize=True, progress=True)

# 3) Rebuild generated pages from their updated templates.
for cmd in [
    ["node", "scripts/build-guides.mjs"],
    ["node", "scripts/build-seo-pages.mjs"],
    ["python3", "scripts/build-answers.py", "."],
    ["python3", "scripts/build-aeo-pages.py", "."],
    ["python3", "scripts/build-apps-pages.py", "."],
]:
    print("run:", " ".join(cmd))
    subprocess.run(cmd, cwd=ROOT, check=True)

# 4) Fix static HTML: titles, preflight image URLs, and twitter:image:alt on every page.
static_changed = 0
for f in sorted(PUBLIC.rglob("*.html")):
    original = f.read_text(encoding="utf-8", errors="ignore")
    text = original
    title_match = re.search(r"<title[^>]*>(.*?)</title>", text, re.S | re.I)
    if not title_match or "</head>" not in text:
        continue
    path = path_for(f)
    title = html.unescape(title_match.group(1).strip())

    if path in OG_TITLE_FIXES:
        text = set_meta(text, "property", "og:title", OG_TITLE_FIXES[path])

    if path == PREFLIGHT_PATH:
        text = set_meta(text, "property", "og:image", PREFLIGHT_SOCIAL_URL)
        text = set_meta(text, "name", "twitter:image", PREFLIGHT_SOCIAL_URL)

    image_url = get_meta_content(text, "name", "twitter:image")
    assert image_url, f"missing twitter:image on {f}"
    alt = SPECIAL_ALT.get(path) or img_alt_for(text, image_url) or (
        DEFAULT_ALT if image_url == DEFAULT_IMAGE else f"{title} preview image"
    )

    text = re.sub(
        r'[ \t]*<meta\b[^>]*\bname="twitter:image:alt"[^>]*>\r?\n?',
        "",
        text,
        flags=re.I,
    )
    img_tag_re = re.compile(r'<meta\b[^>]*\bname="twitter:image"[^>]*>', re.I)
    img_match = img_tag_re.search(text)
    assert img_match, f"missing twitter:image tag on {f}"
    alt_tag = f'\n<meta name="twitter:image:alt" content="{html.escape(alt, quote=True)}">'
    text = text[: img_match.end()] + alt_tag + text[img_match.end() :]

    if text != original:
        f.write_text(text, encoding="utf-8")
        static_changed += 1
print("updated static HTML files:", static_changed)

# 5) Verify all static pages and the new preflight social image.
checked = 0
for f in sorted(PUBLIC.rglob("*.html")):
    text = f.read_text(encoding="utf-8", errors="ignore")
    m = re.search(r"<title[^>]*>(.*?)</title>", text, re.S | re.I)
    if not m or "</head>" not in text:
        continue
    checked += 1
    path = path_for(f)
    title = html.unescape(m.group(1).strip())
    og = get_meta_content(text, "property", "og:title")
    tw_title = get_meta_content(text, "name", "twitter:title")
    tw_image = get_meta_content(text, "name", "twitter:image")
    tw_alt = get_meta_content(text, "name", "twitter:image:alt")
    assert tw_alt, f"missing twitter:image:alt on {f}"
    if path not in {"/free-check/"}:
        assert og == title, f"og:title != title on {f}: {og!r} != {title!r}"
    assert tw_title == title, f"twitter:title != title on {f}"
    assert tw_image, f"missing twitter:image on {f}"
    if path == PREFLIGHT_PATH:
        assert tw_image == PREFLIGHT_SOCIAL_URL, tw_image
        assert og == tw_title == title == OG_TITLE_FIXES[path]
    if path in OG_TITLE_FIXES:
        assert og == OG_TITLE_FIXES[path], (path, og)
print("verified static pages:", checked)

with Image.open(social_image) as im:
    assert im.size == (1200, 628), im.size
    assert im.format == "JPEG", im.format
print("preflight social image:", social_image.relative_to(ROOT), social_image.stat().st_size, "bytes", "1200x628")

for rel in ["scripts/build-guides.mjs", "scripts/build-seo-pages.mjs", "scripts/inject-tracker.mjs"]:
    subprocess.run(["node", "--check", str(ROOT / rel)], check=True)
for rel in ["scripts/build-answers.py", "scripts/build-aeo-pages.py", "scripts/build-apps-pages.py"]:
    subprocess.run([sys.executable, "-m", "py_compile", str(ROOT / rel)], check=True)
print(f"OK: {checked} static pages have matching titles and twitter:image:alt; preflight image is 1200x628")
